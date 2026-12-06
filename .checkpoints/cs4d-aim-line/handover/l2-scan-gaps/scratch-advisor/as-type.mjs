// advisor (outside git): a destructuring from `x as <a qualified type>` and `x satisfies <a qualified type>`, on main's rules and the final head's.
import { pathToFileURL } from "node:url";
const dir = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/l2-scan-gaps/scratch-advisor/";
const main = (await import(pathToFileURL(dir + "rules-main.mts").href)).waysIn;
const head = (await import(pathToFileURL(dir + "rules-head.mts").href)).waysIn;
for (const s of ["const { name } = x as foo.window;", "const { name } = x satisfies foo.window;", "const { URL } = x as lib.document;", "const { read } = x as ns.clipboard;", "const { name } = x as typeof foo.window;"]) {
  const r = (w) => JSON.stringify(w({ file: "packages/client/src/planted.ts", text: s }).map(({ what }) => what));
  console.log(`main ${r(main).padEnd(22)} head ${r(head).padEnd(22)} ${s}`);
}
