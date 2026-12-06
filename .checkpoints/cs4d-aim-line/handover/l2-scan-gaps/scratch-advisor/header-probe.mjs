// advisor (outside git): the head's header, form by form, on main's rules and the final head's (rules-*.mts written by
// ops-probe.mjs in this folder). "R" = the header says refused; "P" = the header says not read (passes).
import { pathToFileURL } from "node:url";
const dir = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/l2-scan-gaps/scratch-advisor/";
const main = (await import(pathToFileURL(dir + "rules-main.mts").href)).waysIn;
const head = (await import(pathToFileURL(dir + "rules-head.mts").href)).waysIn;
const mod = (s) => `async function f(a, c, x, el, foo) {\n${s}\n}\nexport {};`;
const CASES = [
  ["R", "y = defaultView.name;"], ["R", "y = document.defaultView!.globalThis.name;"], ["R", "y = canvas.ownerDocument.defaultView.parent.name;"],
  ["R", "y = (await window).name;"], ["R", "y = (c ? a : window).name;"], ["R", "y = (a || window).name;"], ["R", "y = (a && self).name;"],
  ["R", "y = (x = window).name;"], ["R", "y = (x ||= window).name;"], ["R", "y = (x &&= top).name;"], ["R", "const { name } = x ||= self;"],
  ["R", "const { name } = x &&= window.top;"], ["R", "y = (window as unknown as Window)!.name;"], ["R", 'y = window["top"]["name"];'],
  ["R", "y = window?.top?.name;"], ["R", "const { URL } = a ?? document;"], ["R", "y = (a ?? el.ownerDocument).URL;"],
  ["R", "void (c ? a : navigator.clipboard)!.read();"], ["R", "const { name = '' } = window;"], ["R", "y = window.\n  // a comment\n  top.name;"],
  ["P", "y = (c ? window : a).name;"], ["P", "y = (window ?? a).name;"], ["P", "y = (0, window).name;"], ["P", "y = window.frames[0].name;"],
  ["P", "const w = window; y = w.name;"], ["P", "const { top: { name } } = window;"], ["P", "({ name: y } = window);"], ["P", "y = name;"],
  ["P", "y = Reflect.get(window, 'name');"], ["P", "y = window[k].name;"],
];
let bad = 0;
const run = (w, s, file) => w({ file, text: s }).map(({ what }) => what);
for (const [want, s] of CASES) {
  const m = run(main, mod(s), "packages/client/src/planted.ts"), h = run(head, mod(s), "packages/client/src/planted.ts");
  const ok = want === "R" ? h.length > 0 : h.length === 0;
  if (!ok) bad += 1;
  console.log(`${ok ? "ok  " : "BAD "} ${want} main ${JSON.stringify(m).padEnd(22)} head ${JSON.stringify(h).padEnd(22)} ${s.replace(/\n\s*/g, " ")}`);
}
// The other kinds of script: .js (a JSDoc cast is parentheses), .tsx (an `as`), .mjs.
for (const [file, s] of [["packages/client/src/p.js", "const y = /** @type {Window} */ (window).name;"], ["packages/client/src/p.tsx", "const y = (window as Window).globalThis.name;"], ["packages/client/src/p.mjs", "const { name } = a ?? document.defaultView;"]]) {
  const h = run(head, s, file);
  if (h.length === 0) bad += 1;
  console.log(`${h.length ? "ok  " : "BAD "} R head ${JSON.stringify(h).padEnd(22)} ${file}: ${s}`);
}
console.log(bad === 0 ? `ALL ${CASES.length + 3} AS THE HEADER SAYS` : `${bad} NOT AS THE HEADER SAYS`);
