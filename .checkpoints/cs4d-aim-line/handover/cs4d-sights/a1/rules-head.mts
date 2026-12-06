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

export { waysIn };
