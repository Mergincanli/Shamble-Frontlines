// Scratch (outside git): copies of the worktree's line.ts with one rule changed each, written beside this script
// with their imports pointed at the worktree, so that model.mjs can be run on them. Proves the model can fail.
//   node mutants.mjs
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client/src";
const HERE = "/tmp/claude-0/s/792714475757/scratchpad/nc1-look";
const source = readFileSync(`${ROOT}/cast/line.ts`, "utf8").replaceAll('from "./', `from "${ROOT}/cast/`).replaceAll('from "../', `from "${ROOT}/`);
const FRESH = " && ((postUsed(newer) - (this.#turned[0] ?? 0)) | 0) >= 0";
const SAME = "held[0] === aim[0] && held[1] === aim[1] && held[2] === aim[2] && ";
const TAKE = ") ownFacing(newer, facing);\n    }";
const mutants = {
  "m1-no-post": [FRESH, ""],
  "m3-no-aim": [SAME, ""],
  "never-taken": [TAKE, ") void 0;\n    }"],
};
for (const [name, [from, to]] of Object.entries(mutants)) {
  if (source.split(from).length !== 2) throw new Error(`${name}: the text to change is not there exactly once`);
  writeFileSync(`${HERE}/line-${name}.ts`, source.replace(from, to));
  console.log(`${HERE}/line-${name}.ts`);
}
