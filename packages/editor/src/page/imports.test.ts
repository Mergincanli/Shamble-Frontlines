// The page's one way to a level (EA-E1-F1, its first option; plan-e2 section 2, "One writer, one place that redraws"):
// every shipped script of the tool outside src/document/, read as TypeScript's own parser reads it, so that a comment
// or a string is never taken for code. Refused there: a value import or re-export of `History`, `apply`, `replay` or
// `openLevel` from a document file, by its own name whatever it is called here; any namespace or default import of a
// document file, and any `export *` of one; a dynamic import of a document file, or by a computed name. Allowed: a
// type (`import type`, `{ type History }`, an import type), and the rest of the document by name (`openHistory`,
// `saveLevel`, `playCopy`, the rules' constants and sentences). So the page makes a history only through
// `openHistory`, and the history is the one writer of every level the page holds. Like the source scan
// (sources.spec.ts:1-3), it is a tripwire by name and form: a writer a document file hands on under another name is
// not read. Each refused form has a planted case, beside the tree, which passes. Since E2b, two direction rules beside
// it (engine-architect's EA-E2-2 on E2): a shipped script of the document folder names only the document's own files
// and the client's map and canonical text, and a shipped script of the view folder names no file of the page folder
// (the page may read the view). Both count every form that names a module, a type's too: an import or a re-export, of
// values or of types alone, a bare import, a dynamic import, an import type, an `import = require` and a triple-slash
// reference; and both refuse a dynamic import by a computed name. A page file is found by a relative name or by the
// package's own (`@shamble/editor/...`). Each rule has planted cases that turn it red and allowed plants that pass.
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, test } from "vitest";

/** The tool's source folder, packages/editor/src/, its document and page folders, and the package's own folder. */
const SRC = new URL("../", import.meta.url);
const DOCUMENT = new URL("document/", SRC).href;
const PAGE = new URL("page/", SRC).href;
const PACKAGE = new URL("../", SRC);

/** The package's own name, by which a script may name its files too (`@shamble/editor/src/...`). */
const OWN_NAME = "@shamble/editor/";

/** The modules beyond its own folder that a document file may name (engine-architect's EA-E2-2 on E2). */
const DOCUMENT_READS: readonly string[] = ["@shamble/client/map", "@shamble/client/canonical-text"];

/**
 * The keyword of the plants of a dynamic import or an import type whose address is computed or put together from a
 * template, put in from here: the build checks' scan for markup sinks reads every file of the tool, its tests and their
 * strings included, and takes that form for code wherever it is written (build-checks.mjs, `MARKUP_SINKS`, which says
 * that a word put together from pieces passes it).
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

/** The shipped scripts of one folder of the tool, by their paths under src/. */
const shippedIn = (folder: string): string[] =>
  readdirSync(SRC, { recursive: true })
    .map((name) => name.replaceAll("\\", "/"))
    .filter((name) => scanned(name) && name.startsWith(folder))
    .toSorted();

/** A module a script names: the form that names it, and its name, or null for a dynamic import by a computed name. */
interface Named {
  readonly form: string;
  readonly name: string | null;
}

/** Every module a script names, in every form, a type's too. */
function named(file: URL, text: string): Named[] {
  const tree = ts.createSourceFile(file.pathname, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const found: Named[] = [
    ...tree.referencedFiles.map(({ fileName }) => ({ form: "a reference", name: fileName })),
    ...tree.typeReferenceDirectives.map(({ fileName }) => ({ form: "a type reference", name: fileName })),
  ];
  const literal = (node: ts.Node | undefined): string | null => (node !== undefined && ts.isStringLiteralLike(node) ? node.text : null);
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) {
      found.push({ form: node.importClause?.phaseModifier === ts.SyntaxKind.TypeKeyword ? "a type import" : "an import", name: literal(node.moduleSpecifier) });
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined) {
      found.push({ form: node.isTypeOnly ? "a type re-export" : "a re-export", name: literal(node.moduleSpecifier) });
    } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      found.push({ form: "an import = require", name: literal(node.moduleReference.expression) });
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      found.push({ form: "a dynamic import", name: literal(node.arguments[0]) });
    } else if (ts.isImportTypeNode(node)) {
      found.push({ form: "an import type", name: ts.isLiteralTypeNode(node.argument) ? literal(node.argument.literal) : null });
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** Where a module the script at `file` names lies when it is one of the tool's own files, by a relative name or the package's own; else null. */
function ownFile(file: URL, name: string): string | null {
  if (name.startsWith("./") || name.startsWith("../")) return new URL(name, file).href;
  return name.startsWith(OWN_NAME) ? new URL(name.slice(OWN_NAME.length), PACKAGE).href : null;
}

/** The refusals among the modules a script names, each in words: those `refused` picks, and every computed name. */
const refusing = (file: URL, text: string, refused: (name: string) => boolean): string[] =>
  named(file, text)
    .filter(({ name }) => name === null || refused(name))
    .map(({ form, name }) => (name === null ? `${form} by a computed name` : `${form} of ${name}`));

/** What a document file refuses: a module that is neither the document's own nor the client's map or canonical text. */
const documentRefusals = (file: URL, text: string): string[] =>
  refusing(file, text, (name) => !DOCUMENT_READS.includes(name) && !(ownFile(file, name)?.startsWith(DOCUMENT) ?? false));

/** What a view file refuses: a module of the page folder. */
const viewRefusals = (file: URL, text: string): string[] => refusing(file, text, (name) => ownFile(file, name)?.startsWith(PAGE) ?? false);

/** What a folder's shipped scripts refuse under `rule`, each with its file. */
const treeRefusals = (folder: string, rule: (file: URL, text: string) => string[]): string[] =>
  shippedIn(folder).flatMap((name) => rule(new URL(name, SRC), readFileSync(new URL(name, SRC), "utf8")).map((what) => `${name}: ${what}`));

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

/** The forms that name a page file, `up` the way to src/ from the planted script, each with its refusal; and a computed name. */
const pageForms = (up: string): readonly (readonly [string, string])[] => [
  [`import { NEW_OPEN } from "${up}page/files.ts";`, `an import of ${up}page/files.ts`],
  [`import type { Over } from "${up}page/layout.ts";`, `a type import of ${up}page/layout.ts`],
  [`import { type Over } from "${up}page/layout.ts";`, `an import of ${up}page/layout.ts`],
  [`import "${up}page/tool.css";`, `an import of ${up}page/tool.css`],
  [`export { SNAP_STEPS } from "${up}page/layout.ts";`, `a re-export of ${up}page/layout.ts`],
  [`export type { Over } from "${up}page/layout.ts";`, `a type re-export of ${up}page/layout.ts`],
  [`export * from "${up}page/files.ts";`, `a re-export of ${up}page/files.ts`],
  [`void ${IMPORT}("${up}page/tool.ts");`, `a dynamic import of ${up}page/tool.ts`],
  [`type Page = ${IMPORT}("${up}page/tool.ts").ToolPage;`, `an import type of ${up}page/tool.ts`],
  [`import files = require("${up}page/files.ts");`, `an import = require of ${up}page/files.ts`],
  [`/// <reference path="${up}page/tool.ts" />`, `a reference of ${up}page/tool.ts`],
  ['import { startTool } from "@shamble/editor/src/page/tool.ts";', "an import of @shamble/editor/src/page/tool.ts"],
  [`void ${IMPORT}(name);`, "a dynamic import by a computed name"],
];

describe("the document names only its own files and the client's map and canonical text (EA-E2-2)", () => {
  test("the tree passes, and the rule reads the document's shipped scripts and nothing else", () => {
    const read = shippedIn("document/");
    for (const name of ["document/commands.ts", "document/history.ts", "document/ids.ts", "document/level.ts", "document/play-copy.ts", "document/rules.ts", "document/selection.ts"]) expect(read).toContain(name);
    expect(read.filter((name) => !name.startsWith("document/") || name.endsWith(".test.ts"))).toEqual([]);
    expect(treeRefusals("document/", documentRefusals)).toEqual([]);
  });

  test("a page or view file in any form, a type's too, another module, and a computed name are each refused, from any depth", () => {
    const cases: readonly (readonly [string, string])[] = [
      ...pageForms("../"),
      ['import type { ToolName } from "../view/plan.ts";', "a type import of ../view/plan.ts"],
      ['import { snap } from "../view/plan-math.ts";', "an import of ../view/plan-math.ts"],
      ['import { judgeBundle } from "@shamble/client/verdict";', "an import of @shamble/client/verdict"],
      ['import type { Scene } from "three";', "a type import of three"],
      ['import { readFileSync } from "node:fs";', "an import of node:fs"],
      ['/// <reference types="vite/client" />', "a type reference of vite/client"],
    ];
    for (const [text, refused] of cases) expect(documentRefusals(new URL("document/planted.ts", SRC), text), text).toEqual([refused]);
    expect(documentRefusals(new URL("document/deep/planted.ts", SRC), 'import { NEW_OPEN } from "../../page/files.ts";')).toEqual(["an import of ../../page/files.ts"]);
  });

  test("its own files, the client's map and canonical text, and words that are no code pass", () => {
    const allowed = [
      'import { canonicalOf } from "@shamble/client/canonical-text";',
      'import { type Bounds, readMap } from "@shamble/client/map";',
      'import type { Shape } from "@shamble/client/map";',
      'import { settle } from "./rules.ts";',
      'export { nextId } from "./ids.ts";',
      'type Kept = import("./level.ts").Level;',
      'void import("./history.ts");',
      '// import { NEW_OPEN } from "../page/files.ts";',
      'const words = \'import { NEW_OPEN } from "../page/files.ts"\';',
    ];
    for (const text of allowed) expect(documentRefusals(new URL("document/planted.ts", SRC), text), text).toEqual([]);
    expect(documentRefusals(new URL("document/deep/planted.ts", SRC), 'import { settle } from "../rules.ts";')).toEqual([]);
  });
});

describe("the view names no page file, and the page reads the view's tool names as a type (EA-E2-2)", () => {
  test("the tree passes, the rule reads the view's shipped scripts and nothing else, and layout.ts names the view by import type alone", () => {
    const read = shippedIn("view/");
    for (const name of ["view/drag.ts", "view/plan-math.ts", "view/plan.ts", "view/spawn-drag.ts"]) expect(read).toContain(name);
    expect(read.filter((name) => !name.startsWith("view/") || name.endsWith(".test.ts"))).toEqual([]);
    expect(treeRefusals("view/", viewRefusals)).toEqual([]);
    const layout = new URL("page/layout.ts", SRC);
    expect(named(layout, readFileSync(layout, "utf8"))).toEqual([{ form: "a type import", name: "../view/plan.ts" }]);
  });

  test("a page file in any form, a type's too, and a computed name are each refused, from any depth, by a relative name or the package's own", () => {
    for (const [text, refused] of pageForms("../")) expect(viewRefusals(new URL("view/planted.ts", SRC), text), text).toEqual([refused]);
    // The id helper's old home, named back from a deeper folder (the advisor agent's C9 on plan-e2b).
    expect(viewRefusals(new URL("view/deep/planted.ts", SRC), 'import { nextId } from "../../page/ids.ts";')).toEqual(["an import of ../../page/ids.ts"]);
  });

  test("the document, the client, the view's own files, folders that only look like the page's, and words that are no code pass", () => {
    const allowed = [
      'import { nextId } from "../document/ids.ts";',
      'import type { LevelView } from "../document/level.ts";',
      'import { greyOf } from "@shamble/client/scene";',
      'import { snap } from "./plan-math.ts";',
      'import { NEW_OPEN } from "./page/files.ts";',
      'import { NEW_OPEN } from "../pages/files.ts";',
      'import { startTool } from "@shamble/editor/src/pages/tool.ts";',
      '// import { NEW_OPEN } from "../page/files.ts";',
      'const words = \'import { NEW_OPEN } from "../page/files.ts"\';',
    ];
    for (const text of allowed) expect(viewRefusals(new URL("view/planted.ts", SRC), text), text).toEqual([]);
  });
});
