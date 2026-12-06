// advisor (outside git): a member's key in parentheses, on main's rules and the final head's.
import { pathToFileURL } from "node:url";
const dir = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/l2-scan-gaps/scratch-advisor/";
const main = (await import(pathToFileURL(dir + "rules-main.mts").href)).waysIn;
const head = (await import(pathToFileURL(dir + "rules-head.mts").href)).waysIn;
for (const s of ['y = window[("name")];', 'y = window[("top")].name;', 'y = window[("localStorage")];', 'y = window[("top")]["name"];', 'const { [("name")]: y } = window;', 'y = (window)["name"];', 'y = window["name"];', 'y = window[`name`];']) {
  const r = (w) => JSON.stringify(w({ file: "packages/client/src/planted.ts", text: s }).map(({ what }) => what));
  console.log(`main ${r(main).padEnd(30)} head ${r(head).padEnd(30)} ${s}`);
}
