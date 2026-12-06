// The aim line's a1 (outside git): #95's Lows 1 and 3 probed on the real rules of sources.spec.ts, for the advisor
// agent's look at the final head (its condition 4 at point 5's re-check).
// - The two plants (`||=`, `&&=`): refused on the head; and each would fail were its operator not read, shown by a
//   copy of the head's rules with that one operator taken out of `rightOf` (the plant then passes there).
// - The "Not read" key forms (a key in parentheses or under `as`): each passes on the head and on main (67a3669b),
//   so naming them under "Not read" is true, and the head changes nothing for them.
// Usage: node a1-probe.mjs <head copy of the spec> <main copy of the spec>
// Each copy is cut before its first test(), its playwright import dropped and `waysIn` exported, written to a fixed
// .mts file beside this script and loaded by Node's type stripping (typescript resolves from the worktree's
// node_modules). The rules run unchanged but for the one operator in each mutant.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const DIR = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-sights/a1/";
const OUT = {
  head: `${DIR}rules-head.mts`,
  main: `${DIR}rules-main.mts`,
  noOrEq: `${DIR}rules-head-without-or-equals.mts`,
  noAndEq: `${DIR}rules-head-without-and-equals.mts`,
};
const IMPORT = 'import { expect, test } from "@playwright/test";\n';

const [headPath, mainPath] = process.argv.slice(2);
if (!headPath || !mainPath) {
  console.error("usage: node a1-probe.mjs <head copy of the spec> <main copy of the spec>");
  process.exit(2);
}

function rules(text, label) {
  if (text.split(IMPORT).length !== 2) throw new Error(`${label}: the playwright import does not stand once`);
  const cut = text.indexOf("\ntest(");
  if (cut < 0) throw new Error(`${label}: no test() found`);
  return `${text.slice(0, cut).replace(IMPORT, "")}\nexport { waysIn };\n`;
}

/** The rules with one operator taken out of `rightOf` (the array's text holds each once, the last one without a comma after it). */
function without(text, token, label) {
  const needle = `, k.${token}`;
  if (text.split(needle).length !== 2) throw new Error(`${label}: ${needle} does not stand once`);
  return text.replace(needle, "");
}

const head = rules(readFileSync(headPath, "utf8"), "head");
writeFileSync(OUT.head, head);
writeFileSync(OUT.main, rules(readFileSync(mainPath, "utf8"), "main"));
writeFileSync(OUT.noOrEq, without(head, "BarBarEqualsToken", "head"));
writeFileSync(OUT.noAndEq, without(head, "AmpersandAmpersandEqualsToken", "head"));

const load = async (path) => (await import(pathToFileURL(path).href)).waysIn;
const scan = { head: await load(OUT.head), main: await load(OUT.main), noOrEq: await load(OUT.noOrEq), noAndEq: await load(OUT.noAndEq) };
const what = (waysIn, text) => waysIn({ file: "packages/client/src/planted.ts", text }).map(({ what }) => what);

let bad = 0;
const check = (label, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) bad += 1;
  console.log(`${ok ? "ok  " : "BAD "} ${label}: ${JSON.stringify(got)}${ok ? "" : ` (wanted ${JSON.stringify(want)})`}`);
};

console.log("== the two plants (#95's Low 1)");
const orEq = "const { name } = x ||= top;";
const andEq = "const { name } = x &&= foo.defaultView;";
check(`head refuses   ${orEq}`, what(scan.head, orEq), ["window.name"]);
check(`head refuses   ${andEq}`, what(scan.head, andEq), ["window.name"]);
check(`without ||= in rightOf, passes ${orEq}`, what(scan.noOrEq, orEq), []);
check(`without &&= in rightOf, passes ${andEq}`, what(scan.noAndEq, andEq), []);
check(`main refuses   ${orEq} (unchanged rule)`, what(scan.main, orEq), ["window.name"]);
check(`main refuses   ${andEq} (unchanged rule)`, what(scan.main, andEq), ["window.name"]);

console.log("== the key forms named under \"Not read\" (#95's Low 3, with a key under as)");
const notRead = [
  'const a = window[("name")];',
  'const a = window[("localStorage")];',
  'const a = window[("top")].name;',
  'const { [("name")]: a } = window;',
  'const a = window["name" as "name"];',
  'const a = window["localStorage" as const];',
  'const { ["name" as "name"]: a } = window;',
  'const a = (window as Window)[("name")];',
];
for (const text of notRead) {
  check(`head passes    ${text}`, what(scan.head, text), []);
  check(`main passes    ${text}`, what(scan.main, text), []);
}

console.log("== the same names written plainly stay refused (controls of the probe)");
check("head refuses   window[\"name\"]", what(scan.head, 'const a = window["name"];'), ["window.name"]);
check("head refuses   window[\"localStorage\"]", what(scan.head, 'const a = window["localStorage"];'), ["localStorage"]);
check("head refuses   { [\"name\"]: a } = window", what(scan.head, 'const { ["name"]: a } = window;'), ["window.name"]);

console.log(bad === 0 ? "ALL AS STATED" : `${bad} NOT AS STATED`);
process.exit(bad === 0 ? 0 : 1);
