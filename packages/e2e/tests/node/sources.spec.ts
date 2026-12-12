// L2's static checks, without a browser (EDITOR_V2.md section 8, L2; and engine-architect's EA-L1-2 on L1), read as
// TypeScript's own parser reads the code, so that a comment or a string is never taken for code. A tripwire beside
// play.spec.ts's offers in a browser, it refuses by name and form: a way in for a level that it does not name passes.
// In the player's page, its Worker and their shared types it refuses a name of WAYS_IN, as a name, a property, or a
// member's quoted or computed name (`x["…"]`, `{ "…": a }`, `{ ["…"]: a }`); a listener of a type of LISTENED, on
// any receiver, or of a type not written out; `addEventListener` taken any way but called (a type's member of that
// name is none); `name` read from the window: an owner that starts with `window`, `self`, `globalThis`, `top`,
// `parent` or `frames`, or holds a `window` or a `defaultView` at any place, and has after it only those six
// (`window.top`, `this.window`, `document.defaultView.top`); `URL` read from a `document` or an `ownerDocument`; `read`
// from a `clipboard`; and in the Worker, a `bundle` read. A member is read by a property, a quoted name, or a
// destructuring straight from a variable declaration's value (`const { name } = window`); in the Worker, a `bundle`
// member destructured anywhere is too. Its owner is read by the names it is made of, through parentheses, `!`, `as`,
// `satisfies`, an angle-bracket assertion and `await`, and on to the value right of `??`, `||`, `&&` or an assignment
// (`=`, `??=`, `||=`, `&&=`) and a condition's last branch (`(window as Window).name`, `globalThis["window"].name`,
// `(a ?? window).name`); any other part (a call, `this`, a computed or numeric key) is a name that matches none. Not
// read, for example: the window under another name or reached another way (`const w = window`, `window.frames[0]`,
// `(0, window)`, the value left of those operators, a condition's first branch), a name made at run time or by
// reflection (`Reflect.get`), a key in parentheses or under `as` (`x[("…")]`, `x["…" as "…"]`), a nested
// destructuring (`const { top: { name } } = window`), a destructuring assignment, the bare global `name`, a file
// input's `files`. The page's own requests are play.spec.ts's to hold. Each
// allowed place is named, so that a new one is read by a reviewer before it passes. And the level tool's shipped code
// and page name the game only through the client's exports map, in the forms `imports()` and `tagged()` read. Each
// rule refuses its planted cases, beside the tree, which passes.
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import ts from "typescript";

const root = new URL("../../../../", import.meta.url);
type Source = { file: string; text: string };
type Found = { file: string; what: string; line: string };

/** Whether the scan reads a file: a script of any JavaScript or TypeScript kind, but a test or a type declaration. */
const scanned = (name: string): boolean => /\.[cm]?[jt]sx?$/.test(name) && !/\.test\.|\.d\.[cm]?ts$/.test(name);

/** Every shipped script under a folder of the repository. */
function sources(folder: string): Source[] {
  return readdirSync(new URL(folder, root)).flatMap((name): Source[] => {
    const file = `${folder}/${name}`;
    if (lstatSync(fileURLToPath(new URL(file, root))).isDirectory()) return sources(file);
    return scanned(name) ? [{ file, text: readFileSync(new URL(file, root), "utf8") }] : [];
  });
}

/** A script parsed as its kind: JSX in .tsx and .jsx, plain JavaScript in .js, .mjs and .cjs, else TypeScript. */
function parse({ file, text }: Source): ts.SourceFile {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : file.endsWith(".jsx") ? ts.ScriptKind.JSX : /\.[cm]?js$/.test(file) ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
}

/** The names of the ways in, refused wherever they stand in code: as a name, a property, or a member's quoted or
 * computed name. */
const WAYS_IN = [
  "localStorage", "sessionStorage", "indexedDB", "BroadcastChannel", "caches", "cookie", "cookieStore", "getDirectory", "referrer", "opener",
  "onmessage", "location", "history", "navigation", "getEntries", "getEntriesByName", "getEntriesByType", "documentURI", "baseURI", "serviceWorker",
  "SharedWorker", "readText", "clipboardData", "dataTransfer", "FileReader", "showOpenFilePicker", "showDirectoryPicker", "showSaveFilePicker",
  "launchQueue", "onstorage", "onhashchange", "onpopstate",
];

/** The event types whose listener is refused (each allowed place by name): a message, another tab's write to web
 * storage, a change of the address's fragment, a history entry. */
const LISTENED = ["message", "storage", "hashchange", "popstate"];

/** Whether a string stands as a member's name: `x["…"]`, a destructured member's key, or a member's or a declaration's
 * quoted or computed name (`{ "…": a }`, `{ ["…"]: a }`, `{ "…"() {} }`). */
const keyOf = (node: ts.Node): boolean =>
  (ts.isElementAccessExpression(node.parent) && node.parent.argumentExpression === node) ||
  (ts.isBindingElement(node.parent) && node.parent.propertyName === node) ||
  ts.isComputedPropertyName(node.parent) ||
  (node.parent as ts.Node & { name?: ts.Node }).name === node;

/** The names an owner is made of, outermost first (`document.defaultView` gives ["document", "defaultView"]): a name;
 * a property (`a.b`, `a?.b`) or a member by a quoted name (`a["b"]`); through parentheses, a non-null `!`, `as`,
 * `satisfies`, an angle-bracket assertion and `await`; on to the value right of `??`, `||`, `&&` or an assignment, and
 * a condition's last branch. Any other part (a call, `this`, a computed or numeric key, a comma's) is the empty name,
 * so the names after it still count (`this.window` gives ["", "window"]). */
function ownerPath(node: ts.Expression): string[] {
  if (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isTypeAssertionExpression(node)) {
    return ownerPath(node.expression);
  }
  const k = ts.SyntaxKind;
  const rightOf = [k.QuestionQuestionToken, k.BarBarToken, k.AmpersandAmpersandToken, k.EqualsToken, k.QuestionQuestionEqualsToken, k.BarBarEqualsToken, k.AmpersandAmpersandEqualsToken];
  if (ts.isBinaryExpression(node) && rightOf.includes(node.operatorToken.kind)) return ownerPath(node.right);
  if (ts.isConditionalExpression(node)) return ownerPath(node.whenFalse);
  if (ts.isAwaitExpression(node)) return ownerPath(node.expression);
  if (ts.isIdentifier(node)) return [node.text];
  if (ts.isPropertyAccessExpression(node)) return [...ownerPath(node.expression), node.name.text];
  if (ts.isElementAccessExpression(node)) return [...ownerPath(node.expression), ts.isStringLiteralLike(node.argumentExpression) ? node.argumentExpression.text : ""];
  return [""];
}

/** What a node reads, as [the names of what it reads from, the member's name]: a property, a quoted name, or a member
 * destructured straight from a variable declaration's value (`const { name } = window`; any other destructured
 * member, a parameter's or a nested one's, from nothing named); else nothing. */
function memberRead(node: ts.Node): [string[], string] {
  if (ts.isPropertyAccessExpression(node)) return [ownerPath(node.expression), node.name.text];
  if (ts.isElementAccessExpression(node)) return [ownerPath(node.expression), ts.isStringLiteralLike(node.argumentExpression) ? node.argumentExpression.text : ""];
  if (!ts.isBindingElement(node) || !ts.isObjectBindingPattern(node.parent)) return [[], ""];
  const named = node.propertyName ?? node.name;
  const key = ts.isComputedPropertyName(named) ? named.expression : named;
  const from = node.parent.parent;
  return [ts.isVariableDeclaration(from) && from.initializer !== undefined ? ownerPath(from.initializer) : [], ts.isIdentifier(key) || ts.isStringLiteralLike(key) ? key.text : ""];
}

/** The window's own names. */
const WINDOW = ["window", "self", "globalThis", "top", "parent", "frames"];

/** Whether an owner is the window: it starts with a name of WINDOW, or holds a `window` or a `defaultView` at any
 * place, and has after that name only WINDOW's (`window.top`, `this.window`, `document.defaultView!.top`). */
const windowLike = (owner: string[]): boolean =>
  owner.some((name, at) => (name === "window" || name === "defaultView" || (at === 0 && WINDOW.includes(name))) && owner.slice(at + 1).every((next) => WINDOW.includes(next)));

/** Every way in a script reads; and, in the Worker, every read of a message's `bundle`. */
function waysIn(source: Source): Found[] {
  const tree = parse(source);
  const found: Found[] = [];
  const at = (node: ts.Node, what: string): void => {
    const line = source.text.split("\n")[tree.getLineAndCharacterOfPosition(node.getStart(tree)).line] ?? "";
    found.push({ file: source.file, what, line: line.trim() });
  };
  // `addEventListener` on any receiver, bare or by its quoted name: called, a listener of a LISTENED type and one of a
  // type not written out are found; taken any other way (an alias, a bind, a destructuring), the name is. A type's
  // member is none.
  const listening = (name: ts.Node): void => {
    if (ts.isMethodSignature(name.parent) || ts.isPropertySignature(name.parent)) return;
    const use = (ts.isPropertyAccessExpression(name.parent) && name.parent.name === name) || ts.isElementAccessExpression(name.parent) ? name.parent : name;
    const kind = ts.isCallExpression(use.parent) && use.parent.expression === use ? (use.parent.arguments[0] ?? null) : undefined;
    if (kind === undefined) at(name, "addEventListener taken another way");
    else if (kind === null || !ts.isStringLiteralLike(kind)) at(name, "a listener of a type not written out");
    else if (LISTENED.includes(kind.text)) at(name, `a ${kind.text} listener`);
  };
  const visit = (node: ts.Node): void => {
    const word = ts.isIdentifier(node) ? node.text : ts.isStringLiteralLike(node) && keyOf(node) ? node.text : "";
    if (WAYS_IN.includes(word)) at(node, word);
    if (word === "addEventListener") listening(node);
    const [owner, field] = memberRead(node);
    if (field === "name" && windowLike(owner)) at(node, "window.name");
    if (field === "URL" && ["document", "ownerDocument"].includes(owner.at(-1) ?? "")) at(node, "document.URL");
    if (field === "read" && owner.at(-1) === "clipboard") at(node, "a clipboard read");
    if (field === "bundle" && source.file.startsWith("packages/sim-worker/")) at(node, "a bundle read");
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return found;
}

/** The allowed places, each by its file, its kind and a part of its line. */
const ALLOWED = [
  // The flags' one read of the address: its query alone (boot.ts, `readFlags`).
  { file: "packages/client/src/app/boot.ts", what: "location", part: "readFlags(location.search," },
  // The page's one message listener: its own Worker's blocks (boot.ts, `startGame`).
  { file: "packages/client/src/app/boot.ts", what: "a message listener", part: 'worker.addEventListener("message", listener.blockArrived);' },
  // The level tool's check door's one message listener: the first answer of the Worker it makes for one check and ends
  // at that answer (verdict.ts, `judgeWith`; his Advisor's VERDICT-DOOR (a) and SCAN-LINES (a), E2).
  { file: "packages/client/src/app/verdict.ts", what: "a message listener", part: 'made.addEventListener("message", (event) => finish(answerOf(event.data)));' },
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

test("the player's page, its Worker and their types hold none of the scan's ways in for a level; each allowed place is named", () => {
  const found = ["packages/client/src", "packages/sim-worker/src", "packages/types/src"].flatMap((folder) => sources(folder)).flatMap(waysIn);
  expect(judged(found)).toEqual({ others: [], missing: [] });
});

test("each way in is refused when planted, and a name in a comment, a string or a tag's text is none", () => {
  const page = (text: string, file = "packages/client/src/planted.ts"): string[] => waysIn({ file, text }).map(({ what }) => what);
  const planted: [string, string[]][] = [
    ['addEventListener("message", (event) => take(event.data));', ["a message listener"]],
    ['window.addEventListener("message", take);', ["a message listener"]],
    // On any receiver, by any of its names; of a type not written out; and the name taken another way.
    ['worker.addEventListener("message", heard);', ["a message listener"]],
    ['document.defaultView?.["addEventListener"]("message", take);', ["a message listener"]],
    ["window.addEventListener(kind, take);", ["a listener of a type not written out"]],
    ['const listen = window.addEventListener; listen("message", take);', ["addEventListener taken another way"]],
    ["const { addEventListener: listen } = self;", ["addEventListener taken another way"]],
    ['const { "addEventListener": listen } = self;', ["addEventListener taken another way"]],
    ["self.onmessage = take;", ["onmessage"]],
    ['const kept = localStorage.getItem("level");', ["localStorage"]],
    ['const kept = window["sessionStorage"].getItem("level");', ["sessionStorage"]],
    ['indexedDB.open("shamble");', ["indexedDB"]],
    ["const offered = window.name;", ["window.name"]],
    ['const offered = [top.name, document.defaultView.name, self["name"]];', ["window.name", "window.name", "window.name"]],
    ['const offered = [window.top.name, self.parent?.name, window.frames["name"]];', ["window.name", "window.name", "window.name"]],
    ["const { name: offered } = window;", ["window.name"]],
    // The owner read through its names, each alone: a chain that goes on after `globalThis`, a `window` or a
    // `defaultView`, one name long or more (`this.window.name` was refused before too); through parentheses, `!`, `as`,
    // `satisfies`, an angle-bracket assertion, a name in quotes or backticks, and `??`; and a destructuring from such
    // an owner, or from the value right of `??`, `||`, `&&` or an assignment, a condition's last branch or an `await`.
    ...[
      "window.globalThis.name", "self.globalThis.name", "document.defaultView.top.name", "this.window.top.name", "this.window.name",
      "window.parent.globalThis.top.name", "document.defaultView!.name", "window!.name", "(window).name", 'globalThis["window"].name',
      "window[`top`].name", "(window as Window).name", "(window satisfies Window).name", "(<Window>window).name", "(a ?? window).name",
    ].map((read): [string, string[]] => [`const offered = ${read};`, ["window.name"]]),
    ...["document.defaultView!", "a ?? document.defaultView", "a || document.defaultView", "a && window.top", "c ? a : foo.window", "x = foo.window", "x ??= self", "x ||= top", "x &&= foo.defaultView", "await foo.defaultView"]
      .map((from): [string, string[]] => [`const { name } = ${from};`, ["window.name"]]),
    ["const { URL } = a ?? window.document; const { URL: at } = c ? a : el.ownerDocument; const { read } = a ?? navigator.clipboard;", ["document.URL", "document.URL", "a clipboard read"]],
    // Destructured under a quoted or a computed key.
    ['const { "localStorage": kept, ["opener"]: from, ["name"]: offered } = window;', ["localStorage", "opener", "window.name"]],
    ['new BroadcastChannel("shamble").onmessage = take;', ["BroadcastChannel", "onmessage"]],
    ["const crumbs = document.cookie;", ["cookie"]],
    ['caches.open("level");', ["caches"]],
    ["const before = document.referrer;", ["referrer"]],
    ['window.opener.postMessage("ready", "*");', ["opener"]],
    ["const where = location.hash;", ["location"]],
    ["const where = [document.URL, window.document.URL, canvas.ownerDocument.URL, document.baseURI];", ["document.URL", "document.URL", "document.URL", "baseURI"]],
    ["const where = [document!.URL, (document).URL];", ["document.URL", "document.URL"]],
    ['const where = [history.state, navigation.currentEntry.url, performance.getEntriesByType("navigation")];', ["history", "navigation", "getEntriesByType"]],
    ['const where = [document.documentURI, performance.getEntries(), performance.getEntriesByName("x")];', ["documentURI", "getEntries", "getEntriesByName"]],
    ['navigator.serviceWorker.onmessage = take; new SharedWorker("w.js"); void navigator.clipboard.readText();', ["serviceWorker", "onmessage", "SharedWorker", "readText"]],
    ['const stored = [await navigator.storage.getDirectory(), await cookieStore.get("level")];', ["getDirectory", "cookieStore"]],
    // The clipboard, pasted or dropped data, a file reader or picker.
    ['void navigator.clipboard.read(); addEventListener("paste", (event) => event.clipboardData.getData("text"));', ["a clipboard read", "clipboardData"]],
    ["void navigator.clipboard!.read();", ["a clipboard read"]],
    ["canvas.ondrop = (event) => event.dataTransfer.files; void showOpenFilePicker(); void showDirectoryPicker(); new FileReader();", ["dataTransfer", "showOpenFilePicker", "showDirectoryPicker", "FileReader"]],
    ["void showSaveFilePicker(); launchQueue.setConsumer(take);", ["showSaveFilePicker", "launchQueue"]],
    // Another tab's storage write, the address's fragment, a history entry: by a listener or by a handler.
    ['addEventListener("storage", take); window.addEventListener("hashchange", take); self["addEventListener"]("popstate", take);', ["a storage listener", "a hashchange listener", "a popstate listener"]],
    ["window.onstorage = take; window.onhashchange = take; window.onpopstate = take;", ["onstorage", "onhashchange", "onpopstate"]],
    // A member's quoted or computed name in an object, a method's among them.
    ['Object.assign(self, { "onmessage": take, ["onstorage"]: take }); const kept = { "localStorage"() { return ""; } };', ["onmessage", "onstorage", "localStorage"]],
    // Controls: the page hearing a pointer, a type's member of that name, a node's parent's name and other names the
    // window rule does not take (a chain that leaves the window's names, or holds a call, `this` or a computed key:
    // `window.frames[0]` is not read, as the header says, nor a key in parentheses or under `as`), writing to the
    // clipboard, and the names in a comment and in a string.
    ['canvas.addEventListener("pointerdown", press);', []],
    ["interface Target { addEventListener(type: string, listener: () => void): void }", []],
    ["const label = node.parent.name; void navigator.clipboard.writeText(label);", []],
    ["const labels = [self.node.name, document.defaultView.node.name, make().name, window.top.node.name];", []],
    ["const labels = [this.self.name, make().top.name, window.frames[0].name];", []],
    ['const labels = [window[("name")], window["name" as "name"], window[("localStorage")]]; const { ["name" as "name"]: a } = window;', []],
    ['// localStorage, window.name and location are never read here\nconst words = "BroadcastChannel and document.cookie";', []],
  ];
  for (const [text, whats] of planted) expect(page(text), text).toEqual(whats);
  // Each kind of script is read, and parsed as its kind: code in a tag is code, a tag's text is not.
  const names = ["a.ts", "a.mts", "a.cts", "a.tsx", "a.js", "a.mjs", "a.cjs", "a.jsx", "a.test.ts", "a.d.ts", "a.d.mts", "a.css", "a.json"];
  expect(names.filter(scanned)).toEqual(names.slice(0, 8));
  expect(page('const view = <p>{localStorage.getItem("level")}</p>;', "packages/client/src/planted.tsx")).toEqual(["localStorage"]);
  expect(page("const words = <p>location and window.name are words here</p>;", "packages/client/src/planted.jsx")).toEqual([]);
  // In the Worker, a third door: refused, also destructured; the same read in the page is not the Worker's rule.
  const worker = (text: string): string[] => page(text, "packages/sim-worker/src/planted.ts");
  expect(worker('const level = data["bundle"];')).toEqual(["a bundle read"]);
  expect(worker("const { bundle } = data;")).toEqual(["a bundle read"]);
  expect(worker('const { ["bundle"]: level } = data;')).toEqual(["a bundle read"]);
  expect(worker('addEventListener("message", ({ data: { bundle: level } }) => start(level));')).toEqual(["a message listener", "a bundle read"]);
  expect(page('const level = data["bundle"];')).toEqual([]);
  // An allowed line in another file is refused, and an allowed place gone is said.
  const elsewhere = waysIn({ file: "packages/client/src/app/other.ts", text: "const flags = readFlags(location.search, true);" });
  expect(judged(elsewhere).others).toEqual(elsewhere);
  expect(judged([]).missing).toEqual(ALLOWED);
});

/** Every module a script names: imports and re-exports, dynamic imports, import types, and a file by `new URL(…, import.meta.url)`. */
function imports(source: Source): string[] {
  const named: string[] = [];
  const tree = parse(source);
  // A name under parentheses, `as`, `satisfies`, `!` or a type assertion is still the name as written: the bundler reads it so.
  const bare = (node: ts.Node): ts.Node =>
    ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node) || ts.isTypeAssertionExpression(node) ? bare(node.expression) : node;
  const literal = (node: ts.Node | undefined): string => {
    const name = node === undefined ? undefined : bare(node);
    return name !== undefined && ts.isStringLiteralLike(name) ? name.text : "an import by a computed name";
  };
  const visit = (node: ts.Node): void => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier !== undefined && ts.isStringLiteral(node.moduleSpecifier)) {
      named.push(node.moduleSpecifier.text);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      named.push(literal(node.arguments[0]));
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
      named.push(node.argument.literal.text);
    } else if (ts.isNewExpression(node) && node.expression.getText(tree) === "URL" && node.arguments?.[1]?.getText(tree) === "import.meta.url") {
      named.push(literal(node.arguments[0]));
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return named;
}

/** What a file of the tool may name: a file of the tool's own folder, an entry of the client's exports map, or `three/webgpu`, the 3D view's three as the client's own files name it (SCAN-LINES (a), E2). */
function toolMayName(file: string, name: string): boolean {
  if (name === "three/webgpu") return true;
  if (name.startsWith("./") || name.startsWith("../")) return new URL(name, new URL(file, root)).href.startsWith(new URL("packages/editor/", root).href);
  const manifest = JSON.parse(readFileSync(new URL("packages/client/package.json", root), "utf8")) as { exports: Record<string, unknown> };
  return name.startsWith("@shamble/client/") && Object.keys(manifest.exports).includes(`./${name.slice("@shamble/client/".length)}`);
}

/** How many object members named `member` a script writes, by name or by shorthand (`kept`: FetchedContent's copy of
 * the bytes, which contentInHand makes). */
function written(source: Source, member: string): number {
  let count = 0;
  const visit = (node: ts.Node): void => {
    if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name))) {
      if (node.name.text === member) count += 1;
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(source));
  return count;
}

test("the tool writes no `kept` member (contentInHand's) and one `bundle` member, the hand-over's, by name or by shorthand", () => {
  const tool = sources("packages/editor/src");
  expect(tool.filter((source) => written(source, "kept") > 0)).toEqual([]);
  // The one `bundle` member the tool writes is the hand-over message's (open.ts), never one put into a content.
  expect(tool.map((source) => [source.file, written(source, "bundle")]).filter(([, count]) => count !== 0)).toEqual([["packages/editor/src/play/open.ts", 1]]);
  // The one maker, contentInHand, is seen; a copy written by hand, by name or by shorthand, is refused, and so is a
  // content made from another with its bundle swapped.
  expect(sources("packages/client/src/app").filter((source) => written(source, "kept") > 0).map(({ file }) => file)).toEqual(["packages/client/src/app/content.ts"]);
  expect(written({ file: "planted.ts", text: 'void start.startGame(() => Promise.resolve({ ok: true, value: { bundle, kept: new Uint8Array(bundle) } }));' }, "kept")).toBe(1);
  expect(written({ file: "planted.ts", text: "const kept = new Uint8Array(bundle); use({ bundle, kept });" }, "kept")).toBe(1);
  expect(written({ file: "planted.ts", text: "void start.startGame(() => Promise.resolve({ ok: true, value: { ...fetched.value, bundle: other } }));" }, "bundle")).toBe(1);
});

/** What a page's script and link tags name, the address in either quotes or in none. */
const tagged = (page: string): string[] =>
  [...page.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)].map(([, double, single, bare]) => double ?? single ?? bare ?? "");

test("the tool's shipped code and its page name the game only through the client's exports map, in the forms imports() and tagged() read", () => {
  const named = sources("packages/editor/src").flatMap(({ file, text }) => imports({ file, text }).map((name) => [file, name]));
  for (const address of tagged(readFileSync(new URL("packages/editor/editor.html", root), "utf8"))) named.push(["packages/editor/editor.html", address]);
  expect(named.filter(([file, name]) => !toolMayName(file ?? "", name ?? ""))).toEqual([]);
  // What it names today, its page's script among them; then what is refused: a game file by its path, the client's
  // root or a file not in its map, another package, an import by a computed name.
  expect(named).toContainEqual(["packages/editor/src/play/take.ts", "@shamble/client/start"]);
  expect(named).toContainEqual(["packages/editor/editor.html", "./src/main.ts"]);
  const refused = ["../../client/src/app/boot.ts", "@shamble/client", "@shamble/client/src/app/boot.ts", "@shamble/sim-worker", "three", "an import by a computed name"];
  for (const name of refused) expect(toolMayName("packages/editor/src/main.ts", name), name).toBe(false);
  const text = 'import a from "./a.ts"; export * from "../b.ts"; void import("c"); type D = import("d").D; void import(name); new URL("../e.ts", import.meta.url);';
  expect(imports({ file: "planted.ts", text })).toEqual(["./a.ts", "../b.ts", "c", "d", "an import by a computed name", "../e.ts"]);
  expect(tagged(`<script type="module" src="./a.ts"></script><link rel=stylesheet href='../b.css'><script src=../c.js></script>`)).toEqual(["./a.ts", "../b.css", "../c.js"]);
});

/** What a file of the economy scene may name: a file of the scene's own folder, its bridge's glue in `pkg/` among them,
 * and nothing else (Mustafa's paste of 6 December: nothing wired into the game). */
function sceneMayName(file: string, name: string): boolean {
  return (name.startsWith("./") || name.startsWith("../")) && new URL(name, new URL(file, root)).href.startsWith(new URL("packages/economy-scene/", root).href);
}

test("the economy scene's shipped code and its page name only files of its own folder, in the forms imports() and tagged() read", () => {
  const named = sources("packages/economy-scene/src").flatMap(({ file, text }) => imports({ file, text }).map((name) => [file, name]));
  for (const address of tagged(readFileSync(new URL("packages/economy-scene/economy.html", root), "utf8"))) named.push(["packages/economy-scene/economy.html", address]);
  expect(named.filter(([file, name]) => !sceneMayName(file ?? "", name ?? ""))).toEqual([]);
  // What it names today: its page's script, its Worker, the bridge's glue; then what is refused: a game file by its
  // path, the client by any name, another package, a folder that only starts like the scene's, an import by a
  // computed name, an address from the server's root.
  expect(named).toContainEqual(["packages/economy-scene/economy.html", "./src/main.ts"]);
  expect(named).toContainEqual(["packages/economy-scene/src/main.ts", "./worker.ts?worker"]);
  expect(named).toContainEqual(["packages/economy-scene/src/worker.ts", "../pkg/economy_bridge.js"]);
  const refused = ["../../client/src/app/boot.ts", "@shamble/client/start", "@shamble/sim-worker", "three", "../../economy-scene-old/a.ts", "an import by a computed name", "/src/main.ts"];
  for (const name of refused) expect(sceneMayName("packages/economy-scene/src/main.ts", name), name).toBe(false);
});

/** The look test's folder (EARLY-LOOK (a)): lane 2's page, built into development builds alone. */
const LOOK = "packages/client/src/look-page/";

/** Whether a module's name is three: the package, or a path of it (`three/webgpu`, `three/addons/…`). */
const isThree = (name: string): boolean => name === "three" || name.startsWith("three/");

/** Whether a name written in `file` points into the look test's folder: a relative path that resolves into it, or any
 * other name with that folder in it (the client by a package name, an address from the server's root). */
function namesLook(file: string, name: string): boolean {
  if (name.startsWith("./") || name.startsWith("../")) return new URL(name, new URL(file, root)).href.startsWith(new URL(LOOK, root).href);
  return /(^|\/)look-page(\/|$)/.test(name);
}

/** What a file of the look test's folder may name: a file of its own folder, the picture's interface file (by the file
 * the name resolves to), the shared types by their package's exact name, and three. */
function lookMayName(file: string, name: string): boolean {
  if (isThree(name) || name === "@shamble/types") return true;
  if (!name.startsWith("./") && !name.startsWith("../")) return false;
  const to = new URL(name, new URL(file, root)).href;
  return to.startsWith(new URL(LOOK, root).href) || to === new URL("packages/client/src/picture.ts", root).href;
}

// Three rules over the shipped scripts of the player's page, its Worker and their shared types, and the two pages'
// tags, in the forms imports() and tagged() read. Not read: test files and type declarations (`scanned`);
// packages/net/src (empty until slice 3); the names imports() does not read (`import.meta.glob`, `require`); three by
// a relative path into node_modules; and, for the first two rules, a name worked out at run time outside the look
// test's folder. A dynamic import by such a name stops the build in the client's and the Worker's sources
// (build-checks.mjs, `MARKUP_SINKS`), and for a look file the build's chunk rule reads what the player's run really
// holds (`devChunkProblems`), a path through npm's link included. A file that is only copied (named by a style
// sheet's `url()`, by a page's tag other than script and link, or by `new URL` with a name worked out at run time) is
// no module there: the build's rules read the file itself (the production one that looks for a development page's
// mark, `devFileProblems`, refuses a copied file with the mark; the marker scan and the WebAssembly rule read it
// too), and none reads what it names: security-auditor's S2, open on main. The level tool's `three/webgpu` stays
// under its own rule (`toolMayName`).
test("three is named only in the picture's folder and the look test's; nothing outside the look test's folder names its files; its files name only their own, the picture's interface, the shared types and three", () => {
  const named: [string, string][] = ["packages/client/src", "packages/sim-worker/src", "packages/types/src"]
    .flatMap((folder) => sources(folder))
    .flatMap(({ file, text }) => imports({ file, text }).map((name): [string, string] => [file, name]));
  const pages = ["packages/client/index.html", `${LOOK}look.html`];
  for (const page of pages) for (const address of tagged(readFileSync(new URL(page, root), "utf8"))) named.push([page, address]);
  const inLook = (file: string): boolean => file.startsWith(LOOK);
  // 1. Only the picture's folder and the look test's name three.
  expect(named.filter(([file, name]) => isThree(name) && !file.startsWith("packages/client/src/render/") && !inLook(file))).toEqual([]);
  // 2. Nothing outside the look test's folder names a file of it: no script, not the player's page, and no door of the
  //    client's exports map (the level tool's rule trusts that map's keys).
  expect(named.filter(([file, name]) => !inLook(file) && namesLook(file, name))).toEqual([]);
  const manifest = JSON.parse(readFileSync(new URL("packages/client/package.json", root), "utf8")) as { exports: Record<string, unknown> };
  expect(Object.keys(manifest.exports).length).toBeGreaterThan(0);
  expect(JSON.stringify(manifest.exports)).not.toContain("look-page");
  // 3. The look test's files and its page name only what lookMayName allows.
  expect(named.filter(([file, name]) => inLook(file) && !lookMayName(file, name))).toEqual([]);
  // What is named today, so each rule is known to have read something: three in the picture's folder, the player's
  // page's script, the look test's page's script.
  expect(named).toContainEqual(["packages/client/src/render/scene.ts", "three/webgpu"]);
  expect(named).toContainEqual(["packages/client/index.html", "./src/main.ts"]);
  expect(named).toContainEqual([`${LOOK}look.html`, "./main.ts"]);
  // Planted. What is three and what only looks like it.
  for (const name of ["three", "three/webgpu", "three/addons/loaders/GLTFLoader.js"]) expect(isThree(name), name).toBe(true);
  for (const name of ["threejs", "three-mesh-bvh", "./three.ts", "@shamble/three", "an import by a computed name"]) expect(isThree(name), name).toBe(false);
  // The look test's files named from outside: by a relative path, from the page, from the Worker, by a package name,
  // from the server's root; and what is not one of them: a folder or a file that only starts like its folder.
  const outside = "packages/client/src/app/boot.ts";
  for (const name of ["../look-page/main.ts", "../look-page/hatch/lines.ts?url", "@shamble/client/src/look-page/main.ts", "/src/look-page/main.ts", "look-page/main.ts"]) {
    expect(namesLook(outside, name), name).toBe(true);
  }
  expect(namesLook("packages/client/index.html", "./src/look-page/main.ts")).toBe(true);
  expect(namesLook("packages/sim-worker/src/worker.ts", "../../client/src/look-page/main.ts")).toBe(true);
  for (const name of ["../look-page-old/a.ts", "../look-page.ts", "../picture.ts", "@shamble/types", "three/webgpu", "@shamble/client/src/look-page-old/a.ts"]) {
    expect(namesLook(outside, name), name).toBe(false);
  }
  // A relative name is judged by where it leads, not by its text: `./look-page/` from the app's folder is another folder.
  expect(namesLook(outside, "./look-page/a.ts")).toBe(false);
  // A name under parentheses, `as`, `satisfies`, `!` or a type assertion is read as written (security-auditor's S1: a
  // file named so by `new URL` is copied into the player's build, where no module tells the build's chunk rule).
  const wrapped = [
    'new URL(("../look-page/main.ts"), import.meta.url);',
    'new URL("../look-page/main.ts" as string, import.meta.url);',
    'new URL("../look-page/main.ts" satisfies string, import.meta.url);',
    'new URL("../look-page/main.ts"!, import.meta.url);',
    'new URL(<string>"../look-page/main.ts", import.meta.url);',
    'void import((("../look-page/main.ts") as string)!);',
  ];
  for (const text of wrapped) expect(imports({ file: outside, text }), text).toEqual(["../look-page/main.ts"]);
  // A name that is worked out stays "computed", wrapped or not.
  for (const text of ["new URL((name), import.meta.url);", "void import(`../look-page/${name}`);", 'new URL(("../look-page/" + name) as string, import.meta.url);']) {
    expect(imports({ file: outside, text }), text).toEqual(["an import by a computed name"]);
  }
  // What a file of the look test may name, and what it may not: the picture's folder or the app by a path, the client
  // by a package name, another package, the shared types by a path, a folder that only starts like its own, a file
  // that only starts like the interface file, a computed name, an address from the server's root.
  const inside = `${LOOK}hatch/lines.ts`;
  for (const name of ["./paint.ts", "../main.ts", "../stand-in.ts?url", "../../picture.ts", "@shamble/types", "three", "three/webgpu"]) expect(lookMayName(inside, name), name).toBe(true);
  expect(lookMayName(`${LOOK}main.ts`, "../picture.ts")).toBe(true);
  const refused = [
    "../../render/scene.ts", "../../app/boot.ts", "@shamble/client/start", "@shamble/client", "@shamble/sim-worker", "@shamble/types/src/index.ts",
    "../../look-page-old/a.ts", "../../picture.test.ts", "../../picture.ts.old", "an import by a computed name", "/src/main.ts",
  ];
  for (const name of refused) expect(lookMayName(inside, name), name).toBe(false);
});
