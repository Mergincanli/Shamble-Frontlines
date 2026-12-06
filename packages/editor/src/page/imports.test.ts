// The page's one way to a level (EA-E1-F1, its first option; plan-e2 section 2, "One writer, one place that redraws"):
// every shipped script of the tool outside src/document/, read as TypeScript's own parser reads it, so that a comment
// or a string is never taken for code. Refused there: a value import or re-export of `History`, `apply`, `replay` or
// `openLevel` from a document file, by its own name whatever it is called here; any namespace or default import of a
// document file, and any `export *` of one; a dynamic import of a document file, or by a computed name. Allowed: a
// type (`import type`, `{ type History }`, an import type), and the rest of the document by name (`openHistory`,
// `saveLevel`, `playCopy`, the rules' constants and sentences). So the page makes a history only through
// `openHistory`, and the history is the one writer of every level the page holds. Like the source scan
// (sources.spec.ts:1-3), it is a tripwire by name and form: a writer a document file hands on under another name is
// not read. Each refused form has a planted case, beside the tree, which passes.
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, test } from "vitest";

/** The tool's source folder, packages/editor/src/, and its document folder. */
const SRC = new URL("../", import.meta.url);
const DOCUMENT = new URL("document/", SRC).href;

/**
 * The keyword of the two plants of a dynamic import by a computed name, put in from here: the build checks' scan for
 * markup sinks reads every file of the tool, its tests and their strings included, and takes that form for code
 * wherever it is written (build-checks.mjs, `MARKUP_SINKS`, which says that a word put together from pieces passes it).
 */
const IMPORT = "import";

/** The document's writer and its ways to a writable level: the page names them as types only. */
const WRITERS: readonly string[] = ["History", "apply", "replay", "openLevel"];

/** Whether the scan reads a file: a script of any JavaScript or TypeScript kind, but a test or a type declaration (as sources.spec.ts:32). */
const scanned = (name: string): boolean => /\.[cm]?[jt]sx?$/.test(name) && !/\.test\.|\.d\.[cm]?ts$/.test(name);

/** The shipped scripts of the tool outside its document folder, by their paths under src/. */
function scripts(): string[] {
  return readdirSync(SRC, { recursive: true })
    .map((name) => name.replaceAll("\\", "/"))
    .filter((name) => scanned(name) && !name.startsWith("document/"))
    .toSorted();
}

/** Whether a module that the script at `file` names is a file of the document folder. */
const isDocument = (file: URL, name: string): boolean => (name.startsWith("./") || name.startsWith("../")) && new URL(name, file).href.startsWith(DOCUMENT);

/** The name a specifier imports or re-exports, whatever it is called here (`{ History as Kept }` imports `History`). */
const exported = (specifier: ts.ImportSpecifier | ts.ExportSpecifier): string => (specifier.propertyName ?? specifier.name).text;

/** What a script refuses, each in words: the form and the module it names. */
function refusals(file: URL, text: string): string[] {
  const tree = ts.createSourceFile(file.pathname, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && isDocument(file, node.moduleSpecifier.text)) {
      const from = node.moduleSpecifier.text;
      const clause = node.importClause;
      const typeOnly = clause?.phaseModifier === ts.SyntaxKind.TypeKeyword;
      if (clause?.name !== undefined) found.push(`a default import of ${from}`);
      const bindings = clause?.namedBindings;
      if (bindings !== undefined && ts.isNamespaceImport(bindings)) found.push(`a namespace import of ${from}`);
      if (bindings !== undefined && ts.isNamedImports(bindings) && !typeOnly) {
        for (const specifier of bindings.elements) {
          if (!specifier.isTypeOnly && WRITERS.includes(exported(specifier))) found.push(`a value import of ${exported(specifier)} from ${from}`);
        }
      }
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined && ts.isStringLiteral(node.moduleSpecifier) && isDocument(file, node.moduleSpecifier.text)) {
      const from = node.moduleSpecifier.text;
      const clause = node.exportClause;
      if (clause === undefined || ts.isNamespaceExport(clause)) found.push(`an export * of ${from}`);
      else if (!node.isTypeOnly) {
        for (const specifier of clause.elements) {
          if (!specifier.isTypeOnly && WRITERS.includes(exported(specifier))) found.push(`a value re-export of ${exported(specifier)} from ${from}`);
        }
      }
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [first] = node.arguments;
      if (first === undefined || !ts.isStringLiteralLike(first)) found.push("a dynamic import by a computed name");
      else if (isDocument(file, first.text)) found.push(`a dynamic import of ${first.text}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** What a planted script at `path` under src/ refuses. */
const planted = (text: string, path = "page/planted.ts"): string[] => refusals(new URL(path, SRC), text);

describe("the page names the document's writer as a type only, so a level is written by its history alone (EA-E1-F1)", () => {
  test("the tree passes, and the scan reads the tool's shipped scripts and none of the document's", () => {
    const read = scripts();
    for (const name of ["main.ts", "play/end.ts", "play/open.ts", "play/take.ts"]) expect(read).toContain(name);
    expect(read.filter((name) => name.startsWith("document/") || name.endsWith(".test.ts") || name.endsWith(".d.ts"))).toEqual([]);
    const found = read.flatMap((name) => refusals(new URL(name, SRC), readFileSync(new URL(name, SRC), "utf8")).map((what) => `${name}: ${what}`));
    expect(found).toEqual([]);
  });

  test("each refused form is refused, from any depth of folder, by the name it imports, whatever it is called here", () => {
    const cases: readonly (readonly [string, string])[] = [
      ['import { History } from "../document/history.ts";', "a value import of History from ../document/history.ts"],
      ['import { History as Kept } from "../document/history.ts";', "a value import of History from ../document/history.ts"],
      ['import { apply, type Command } from "../document/commands.ts";', "a value import of apply from ../document/commands.ts"],
      ['import { replay } from "../document/commands.ts";', "a value import of replay from ../document/commands.ts"],
      ['import { openLevel, saveLevel } from "../document/level.ts";', "a value import of openLevel from ../document/level.ts"],
      ['import * as level from "../document/level.ts";', "a namespace import of ../document/level.ts"],
      ['import type * as level from "../document/level.ts";', "a namespace import of ../document/level.ts"],
      ['import level from "../document/level.ts";', "a default import of ../document/level.ts"],
      ['import level, { saveLevel } from "../document/level.ts";', "a default import of ../document/level.ts"],
      ['void import("../document/history.ts");', "a dynamic import of ../document/history.ts"],
      [`void ${IMPORT}(name);`, "a dynamic import by a computed name"],
      [`void ${IMPORT}(\`../document/\${name}.ts\`);`, "a dynamic import by a computed name"],
      ['export { openLevel } from "../document/level.ts";', "a value re-export of openLevel from ../document/level.ts"],
      ['export { History as Writer } from "../document/history.ts";', "a value re-export of History from ../document/history.ts"],
      ['export * from "../document/commands.ts";', "an export * of ../document/commands.ts"],
      ['export * as commands from "../document/commands.ts";', "an export * of ../document/commands.ts"],
      ['import { History } from "./document/history.ts";', "a value import of History from ./document/history.ts"],
    ];
    for (const [text, refused] of cases) expect(planted(text, text.includes('"./document/') ? "main-planted.ts" : "page/planted.ts"), text).toEqual([refused]);
    expect(planted('import { replay } from "../../document/commands.ts";', "view/plan/planted.ts")).toEqual(["a value import of replay from ../../document/commands.ts"]);
    expect(planted('import { apply } from "./commands.ts";', "page/document/planted.ts")).toEqual([]);
  });

  test("each allowed form passes: types, the rest of the document by name, a module that only looks like one, and words that are no code", () => {
    const allowed = [
      'import { type History, openHistory } from "../document/history.ts";',
      'import type { History } from "../document/history.ts";',
      'import type { Command } from "../document/commands.ts";',
      'import { LISTS, saveLevel } from "../document/level.ts";',
      'import { playCopy } from "../document/play-copy.ts";',
      'export type { History } from "../document/history.ts";',
      'export { type History, openHistory } from "../document/history.ts";',
      'type Writer = import("../document/history.ts").History;',
      'import { History } from "./history.ts";',
      'void import("@shamble/client/start");',
      '// import { History } from "../document/history.ts";',
      'const words = \'import { openLevel } from "../document/level.ts"\';',
    ];
    for (const text of allowed) expect(planted(text), text).toEqual([]);
  });
});
