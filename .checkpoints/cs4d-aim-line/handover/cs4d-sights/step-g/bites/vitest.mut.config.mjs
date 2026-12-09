// Bite checks for step g (never committed): the client package's own Vite settings with one plugin more, which
// changes one piece of one module's text in memory as vitest loads it. No source file is written. The runner beside
// this file (run-bites.mjs) names the change in the environment.
import { mergeConfig } from "vite";
import base from "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client/vite.config.mjs";

const file = process.env["MUT_FILE"] ?? "";
const from = process.env["MUT_FROM"] ?? "";
const to = process.env["MUT_TO"] ?? "";

const mutate = {
  name: "bite",
  enforce: "pre",
  transform(code, id) {
    if (file === "" || !id.split("?")[0].endsWith(file)) return null;
    const parts = code.split(from);
    if (parts.length !== 2) {
      console.error(`BITE NOT APPLIED: ${file} holds the text ${parts.length - 1} times`);
      throw new Error("the bite's text was not found once");
    }
    console.error("BITE APPLIED");
    return { code: parts.join(to), map: null };
  },
};

// The runner's cache of transformed modules is off: it is keyed by a file's text, so a second run would reuse the
// first run's unchanged module and the change would never be applied.
export default mergeConfig(base, { plugins: [mutate], test: { fsModuleCache: false } });
