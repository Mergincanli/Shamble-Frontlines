// L2's static checks, without a browser (EDITOR_V2.md section 8, L2; and engine-architect's EA-L1-2 on L1), read as
// TypeScript's own parser reads the code, so that a comment or a string is never taken for code. The player's page and
// its Worker hold no way in for a level but the page's own ./content.json: no listener for another window's messages,
// no storage, no window name, BroadcastChannel, cookie, cache store, referrer or opener, no read of the address but the
// flags', and the Worker takes a level through its two doors alone. Each allowed place is named, so that a new one is
// read by a reviewer before it passes. And the level tool's shipped code and page reach the game only through the
// client's exports map. Each rule refuses its planted cases, beside the tree, which passes.
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import ts from "typescript";

const root = new URL("../../../../", import.meta.url);
type Source = { file: string; text: string };
type Found = { file: string; what: string; line: string };

/** Every shipped script under a folder of the repository; its tests and type declarations are left out. */
function sources(folder: string): Source[] {
  return readdirSync(new URL(folder, root)).flatMap((name): Source[] => {
    const file = `${folder}/${name}`;
    if (lstatSync(fileURLToPath(new URL(file, root))).isDirectory()) return sources(file);
    return /\.(ts|mjs)$/.test(name) && !/\.test\.|\.d\.m?ts$/.test(name) ? [{ file, text: readFileSync(new URL(file, root), "utf8") }] : [];
  });
}

const parse = ({ file, text }: Source): ts.SourceFile => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".mjs") ? ts.ScriptKind.JS : ts.ScriptKind.TS);

/** The names of the ways in, wherever they stand in code: as a name, a property or a property's quoted name. */
const WAYS_IN = ["localStorage", "sessionStorage", "indexedDB", "BroadcastChannel", "caches", "cookie", "referrer", "opener", "onmessage", "location"];

/** Every way in a script reads; and, in the Worker, every read of a message's `bundle`. */
function waysIn(source: Source): Found[] {
  const tree = parse(source);
  const found: Found[] = [];
  const at = (node: ts.Node, what: string): void => {
    const line = source.text.split("\n")[tree.getLineAndCharacterOfPosition(node.getStart(tree)).line] ?? "";
    found.push({ file: source.file, what, line: line.trim() });
  };
  const visit = (node: ts.Node): void => {
    const quoted = ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression) ? node.argumentExpression.text : "";
    if (ts.isIdentifier(node) && WAYS_IN.includes(node.text)) at(node, node.text);
    if (WAYS_IN.includes(quoted)) at(node, quoted);
    const owner = ts.isPropertyAccessExpression(node) ? node.expression.getText(tree) : "";
    const field = ts.isPropertyAccessExpression(node) ? node.name.text : quoted;
    if (field === "name" && ["window", "self", "globalThis"].includes(owner)) at(node, "window.name");
    if (owner === "document" && ["URL", "documentURI", "baseURI"].includes(field)) at(node, `document.${field}`);
    if (field === "bundle" && source.file.startsWith("packages/sim-worker/")) at(node, "a bundle read");
    if (ts.isCallExpression(node) && /^((window|self|globalThis)\.)?addEventListener$/.test(node.expression.getText(tree))) {
      const kind = node.arguments[0];
      if (kind !== undefined && ts.isStringLiteralLike(kind) && kind.text === "message") at(node, "a message listener");
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** The allowed places, each by its file, its kind and a part of its line. */
const ALLOWED = [
  // The flags' one read of the address: its query alone (boot.ts, `readFlags`).
  { file: "packages/client/src/app/boot.ts", what: "location", part: "readFlags(location.search," },
  // The Worker's one listener; and its two doors for a level, each checked and then used: start, and a development
  // build's replay (messages.ts, `isPageToWorker`; worker.ts).
  { file: "packages/sim-worker/src/worker.ts", what: "a message listener", part: 'addEventListener("message",' },
  { file: "packages/sim-worker/src/messages.ts", what: "a bundle read", part: 'return isCount(value["padBytes"]) && isBundle(value["bundle"]);' },
  { file: "packages/sim-worker/src/messages.ts", what: "a bundle read", part: '__SHAMBLE_DEVTOOLS__ && isBundle(value["recording"]) && isBundle(value["bundle"])' },
  { file: "packages/sim-worker/src/worker.ts", what: "a bundle read", part: "start(data.padBytes, data.bundle)" },
  { file: "packages/sim-worker/src/worker.ts", what: "a bundle read", part: "new Uint8Array(data.bundle)" },
];

/** The places found that are not allowed, and the allowed places not found (each allowed place matches once). */
function judged(found: Found[]): { others: Found[]; missing: typeof ALLOWED } {
  const missing = [...ALLOWED];
  const others = found.filter((hit) => {
    const at = missing.findIndex((place) => place.file === hit.file && place.what === hit.what && hit.line.includes(place.part));
    if (at >= 0) missing.splice(at, 1);
    return at < 0;
  });
  return { others, missing };
}

test("the player's page and its Worker hold no way in for a level but ./content.json; each allowed place is named", () => {
  const found = [...sources("packages/client/src"), ...sources("packages/sim-worker/src")].flatMap(waysIn);
  expect(judged(found)).toEqual({ others: [], missing: [] });
});

test("each way in is refused when planted, and a name in a comment or a string is none", () => {
  const page = (text: string): string[] => waysIn({ file: "packages/client/src/planted.ts", text }).map(({ what }) => what);
  const planted: [string, string[]][] = [
    ['addEventListener("message", (event) => take(event.data));', ["a message listener"]],
    ['window.addEventListener("message", take);', ["a message listener"]],
    ["self.onmessage = take;", ["onmessage"]],
    ['const kept = localStorage.getItem("level");', ["localStorage"]],
    ['const kept = window["sessionStorage"].getItem("level");', ["sessionStorage"]],
    ['indexedDB.open("shamble");', ["indexedDB"]],
    ["const offered = window.name;", ["window.name"]],
    ['new BroadcastChannel("shamble").onmessage = take;', ["BroadcastChannel", "onmessage"]],
    ["const crumbs = document.cookie;", ["cookie"]],
    ['caches.open("level");', ["caches"]],
    ["const before = document.referrer;", ["referrer"]],
    ['window.opener.postMessage("ready", "*");', ["opener"]],
    ["const where = location.hash;", ["location"]],
    ["const where = document.URL;", ["document.URL"]],
    // Controls: the page hearing its own Worker, and the names in a comment and in a string.
    ['worker.addEventListener("message", heard);', []],
    ['// localStorage, window.name and location are never read here\nconst words = "BroadcastChannel and document.cookie";', []],
  ];
  for (const [text, whats] of planted) expect(page(text), text).toEqual(whats);
  // In the Worker, a third door: refused; the same read in the page is not the Worker's rule.
  expect(waysIn({ file: "packages/sim-worker/src/planted.ts", text: 'const level = data["bundle"];' }).map(({ what }) => what)).toEqual(["a bundle read"]);
  expect(page('const level = data["bundle"];')).toEqual([]);
  // An allowed line in another file is refused, and an allowed place gone is said.
  const elsewhere = waysIn({ file: "packages/client/src/app/other.ts", text: "const flags = readFlags(location.search, true);" });
  expect(judged(elsewhere).others).toEqual(elsewhere);
  expect(judged([]).missing).toEqual(ALLOWED);
});

/** Every module a script names: imports and re-exports, dynamic imports, and import types. */
function imports(source: Source): string[] {
  const named: string[] = [];
  const visit = (node: ts.Node): void => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier !== undefined && ts.isStringLiteral(node.moduleSpecifier)) {
      named.push(node.moduleSpecifier.text);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const first = node.arguments[0];
      named.push(first !== undefined && ts.isStringLiteralLike(first) ? first.text : "an import by a computed name");
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
      named.push(node.argument.literal.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(source));
  return named;
}

/** What a file of the tool may name: a file of the tool's own folder, or an entry of the client's exports map. */
function toolMayName(file: string, name: string): boolean {
  if (name.startsWith("./") || name.startsWith("../")) return new URL(name, new URL(file, root)).href.startsWith(new URL("packages/editor/", root).href);
  const manifest = JSON.parse(readFileSync(new URL("packages/client/package.json", root), "utf8")) as { exports: Record<string, unknown> };
  return name.startsWith("@shamble/client/") && Object.keys(manifest.exports).includes(`./${name.slice("@shamble/client/".length)}`);
}

/** How many object members named `kept` a script writes: FetchedContent's copy of the bytes, which contentInHand makes. */
function keptWritten(source: Source): number {
  let count = 0;
  const visit = (node: ts.Node): void => {
    if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name))) {
      if (node.name.text === "kept") count += 1;
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(source));
  return count;
}

test("the tool makes the content its tab starts on only through contentInHand: it writes no `kept` copy of its own", () => {
  expect(sources("packages/editor/src").filter((source) => keptWritten(source) > 0)).toEqual([]);
  // The one maker, contentInHand, is seen; a copy written by hand, by name or by shorthand, is refused.
  expect(sources("packages/client/src/app").filter((source) => keptWritten(source) > 0).map(({ file }) => file)).toEqual(["packages/client/src/app/content.ts"]);
  expect(keptWritten({ file: "planted.ts", text: 'void start.startGame(() => Promise.resolve({ ok: true, value: { bundle, kept: new Uint8Array(bundle) } }));' })).toBe(1);
  expect(keptWritten({ file: "planted.ts", text: "const kept = new Uint8Array(bundle); use({ bundle, kept });" })).toBe(1);
});

test("the tool's shipped code and its page reach the game only through the client's exports map", () => {
  const named = sources("packages/editor/src").flatMap(({ file, text }) => imports({ file, text }).map((name) => [file, name]));
  const page = readFileSync(new URL("packages/editor/editor.html", root), "utf8");
  for (const [, address] of page.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]*)"/g)) named.push(["packages/editor/editor.html", address ?? ""]);
  expect(named.filter(([file, name]) => !toolMayName(file ?? "", name ?? ""))).toEqual([]);
  // What it names today, its page's script among them; then what is refused: a game file by its path, the client's
  // root or a file not in its map, another package, an import by a computed name.
  expect(named).toContainEqual(["packages/editor/src/play/take.ts", "@shamble/client/start"]);
  expect(named).toContainEqual(["packages/editor/editor.html", "./src/main.ts"]);
  const refused = ["../../client/src/app/boot.ts", "@shamble/client", "@shamble/client/src/app/boot.ts", "@shamble/sim-worker", "three", "an import by a computed name"];
  for (const name of refused) expect(toolMayName("packages/editor/src/main.ts", name), name).toBe(false);
  const text = 'import a from "./a.ts"; export * from "../b.ts"; void import("c"); type D = import("d").D; void import(name);';
  expect(imports({ file: "planted.ts", text })).toEqual(["./a.ts", "../b.ts", "c", "d", "an import by a computed name"]);
});
