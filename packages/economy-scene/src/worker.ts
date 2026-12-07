// The economy scene's Worker: it loads the bridge (its glue and WebAssembly, which a development build writes into
// pkg/) and hands the rest to the host (bridge-host.ts). No type check reads this file before the build, because pkg/
// does not exist then: both of the package's type checks leave it out (tsconfig.json), it is kept to these few lines,
// and the browser spec runs the host it calls on the built glue (packages/e2e/tests/economy-scene/bridge.spec.ts).
import init, { Scene } from "../pkg/economy_bridge.js";
import { runHost } from "./bridge-host.ts";

init().then(
  () => runHost(() => new Scene(), (message) => postMessage(message), (ms, run) => setInterval(run, ms)),
  (error: unknown) => postMessage({ kind: "failure", reason: `the bridge did not load: ${error instanceof Error ? error.message : String(error)}` }),
);
