// advisor (outside git): SEC-L2G-1's class, generated. A destructuring's value, and a member's owner in parentheses,
// built from every operator kind around a window-like, document-like or clipboard-like operand, on three copies of the
// scan's rules: main 08cd1ca8, the reviewed head a6173a07 and the final head 0092e80d. Each form is run in a module
// (an `export {}` after it) inside an async generator, so `await` and `yield` parse as operators.
// Prints, per operator kind, the forms main refuses that a head passes (a regression), and the counts.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const IMPORT = 'import { expect, test } from "@playwright/test";\n';
async function load(name) {
  const text = readFileSync(join(here, `${name}.spec.ts`), "utf8");
  if (text.split(IMPORT).length !== 2) throw new Error(name);
  const out = join(here, `rules-${name}.mts`);
  writeFileSync(out, `${text.slice(0, text.indexOf("\ntest(")).replace(IMPORT, "")}\nexport { waysIn };\n`);
  return (await import(pathToFileURL(out).href)).waysIn;
}
const rules = { main: await load("main"), a6173a07: await load("a6173a07"), head: await load("head") };

const OPERANDS = {
  name: ["window", "self", "foo.window", "document.defaultView", "window.top", "el.ownerDocument.defaultView!", "this.window"],
  URL: ["document", "window.document", "el.ownerDocument", "this.document"],
  read: ["navigator.clipboard", "clipboard"],
};
const OTHER = "a";
// [kind, make(o) -> expression]; o is the window-, document- or clipboard-like operand.
const BIN = ["??", "||", "&&", "=", "??=", "||=", "&&=", "+", "-", "*", "/", "%", "**", "<<", ">>", ">>>", "&", "|", "^",
  "==", "!=", "===", "!==", "<", ">", "<=", ">=", "instanceof", "in", "+=", "-=", "*=", "/=", "%=", "**=", "<<=", ">>=",
  ">>>=", "&=", "|=", "^="];
const OPS = [
  ...BIN.map((op) => [`right of ${op}`, (o) => `x ${op} ${o}`]),
  ...BIN.filter((op) => !op.endsWith("=") || ["==", "!=", "===", "!==", "<=", ">="].includes(op)).map((op) => [`left of ${op}`, (o) => `${o} ${op} ${OTHER}`]),
  ["cond last", (o) => `c ? ${OTHER} : ${o}`], ["cond first", (o) => `c ? ${o} : ${OTHER}`], ["cond test", (o) => `${o} ? b : ${OTHER}`],
  ["await", (o) => `await ${o}`], ["await ( )", (o) => `await (${o})`], ["yield", (o) => `yield ${o}`], ["yield*", (o) => `yield* ${o}`],
  ...["!", "typeof ", "void ", "delete ", "-", "+", "~", "++", "--"].map((op) => [`prefix ${op.trim()}`, (o) => `${op}${o}`]),
  ["postfix ++", (o) => `${o}++`], ["new", (o) => `new ${o}`], ["new ()", (o) => `new ${o}()`],
  ["as", (o) => `${o} as Window`], ["as const-ish", (o) => `${o} as unknown as Window`], ["satisfies", (o) => `${o} satisfies Window`],
  ["<T>", (o) => `<Window>${o}`], ["as typeof", (o) => `x as typeof ${o}`], ["satisfies typeof", (o) => `x satisfies typeof ${o}`],
  ["!", (o) => `${o}!`], ["( )", (o) => `(${o})`], ["comma right", (o) => `(${OTHER}, ${o})`], ["comma left", (o) => `(${o}, ${OTHER})`],
  ["arrow", (o) => `() => ${o}`], ["async arrow", (o) => `async () => ${o}`], ["instantiation", (o) => `${o}<T>`],
  ["nested ?? in ( )", (o) => `a ?? (b || ${o})`], ["cond in cond", (o) => `c ? a : d ? b : ${o}`], ["await ??", (o) => `await (a ?? ${o})`],
  ["?? await", (o) => `a ?? await ${o}`], ["= ??", (o) => `x = a ?? ${o}`], ["?? as", (o) => `a ?? ${o} as Window`],
  ["template", (o) => `\`\${${o}}\``], ["tagged", (o) => `${o}\`t\``], ["call", (o) => `${o}()`], ["optional call", (o) => `${o}?.()`],
];
const wrapModule = (stmt) => `async function* g(x, c, a, b, d, el, foo, T) {\n${stmt}\n}\nexport {};`;
const run = (waysIn, text) => waysIn({ file: "packages/client/src/planted.ts", text }).map(({ what }) => what).sort();
const lost = (b, h) => b.filter((w) => b.filter((x) => x === w).length > h.filter((x) => x === w).length);
const byKind = new Map();
let forms = 0, lostA = 0, lostH = 0, gained = 0;
const WHAT = { name: "window.name", URL: "document.URL", read: "a clipboard read" };
for (const [kind, make] of OPS) {
  for (const [field, operands] of Object.entries(OPERANDS)) {
    for (const o of operands) {
      const expr = make(o);
      for (const stmt of [`const { ${field} } = ${expr};`, `y = (${expr}).${field};`, `y = (${expr})["${field}"];`]) {
        forms += 1;
        const text = wrapModule(stmt);
        const [m, a, h] = [run(rules.main, text), run(rules.a6173a07, text), run(rules.head, text)];
        const lA = lost(m, a).filter((w) => w === WHAT[field]), lH = lost(m, h).filter((w) => w === WHAT[field]);
        if (lA.length) lostA += 1;
        if (lH.length) lostH += 1;
        if (lost(h, m).length) gained += 1;
        if (lA.length || lH.length) {
          const e = byKind.get(kind) ?? { a: 0, h: 0, ex: [] };
          if (lA.length) e.a += 1;
          if (lH.length) { e.h += 1; if (e.ex.length < 2) e.ex.push(stmt); }
          byKind.set(kind, e);
        }
      }
    }
  }
}
console.log("kind | main refuses, a6173a07 passes | main refuses, final head passes | examples passing the final head");
for (const [kind, e] of byKind) console.log(`${kind} | ${e.a} | ${e.h} | ${e.ex.join("  ")}`);
console.log(`${forms} forms; lost on a6173a07 ${lostA}; lost on the final head ${lostH}; refused by the final head and not main ${gained}`);
