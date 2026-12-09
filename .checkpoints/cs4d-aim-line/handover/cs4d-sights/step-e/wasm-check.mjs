// Scratch (outside git): the sights' cases through the test-only WebAssembly module of the clean worktree
// `.gate/d-tree`, both profiles, before the boundary test exists. Prints each profile's answer to the committed
// text (empty means equal) and to a text with one answer changed.
import { readFileSync } from "node:fs";

const root = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/d-tree/";
const text = readFileSync(`${root}crates/devtools/vectors/sights-cases.txt`, "utf8");
const changed = text.replace("-> hit -100 300 0", "-> hit -100 301 0");
for (const profile of ["release", "dev"]) {
  const glue = await import(`${root}.gate/rules-module/${profile}/devtools.js`);
  glue.initSync({ module: readFileSync(`${root}.gate/rules-module/${profile}/devtools_bg.wasm`) });
  const started = performance.now();
  const equal = glue.sights_cases(text);
  console.log(`${profile}: ${JSON.stringify(equal)} in ${Math.round(performance.now() - started)} ms`);
  console.log(`${profile}, one answer changed: ${JSON.stringify(glue.sights_cases(changed))}`);
}
