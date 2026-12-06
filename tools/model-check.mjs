// The model checker's command (never shipped): one GLB file held to the script halves of the export rules' checks
// (docs/research/asset-export-rules.md section 5) and to one row of his starting budgets (docs/LOOK_V2.md section 8).
// Run from the repository root; it needs no install:
//   node tools/model-check.mjs <file.glb> --class <row> [--slots a,b] [--sockets a,b] [--held-gun]
//        [--eject-forward x,y,z --eject-up x,y,z] [--test-box <node>] [--json]
// Exit 0 on PASS or WARN, 1 on FAIL, 2 on a file that cannot be opened or a wrong call, 3 on HELD (the file holds
// what his open Textures call covers). The checks and the command's own logic live with the client's code and its
// tests: packages/client/src/assets/model-check.mjs and model-check-run.mjs. This file only hands them Node's parts.
import { readFileSync } from "node:fs";
import { runModelCheck } from "../packages/client/src/assets/model-check-run.mjs";

const budgetsText = readFileSync(new URL("../packages/client/src/assets/budgets.json", import.meta.url), "utf8");
const { lines, exitCode } = runModelCheck({ args: process.argv.slice(2), readFile: (path) => readFileSync(path), budgetsText });
for (const line of lines) console.log(line);
process.exitCode = exitCode;
