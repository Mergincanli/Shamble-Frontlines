// The economy scene's Worker: it loads the bridge (its glue and WebAssembly, which a development build writes into
// pkg/) and hands the rest to the host (bridge-host.ts): its own posts, its timer, and its page's messages. No type
// check reads this file before the build, because pkg/ does not exist then: both of the package's type checks leave it
// out (tsconfig.json), it is kept to these few lines, and the browser spec runs the host it calls on the built glue
// (packages/e2e/tests/economy-scene/bridge.spec.ts).
import init, { Scene } from "../pkg/economy_bridge.js";
import { runHost } from "./bridge-host.ts";

const reasonOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

init()
  .then(
    () => {
      const handle = runHost(
        () => new Scene(),
        (message) => postMessage(message),
        (ms, run) => {
          const timer = setInterval(run, ms);
          return () => clearInterval(timer);
        },
      );
      addEventListener("message", (event: MessageEvent<unknown>) => handle(event.data));
    },
    (error: unknown) => postMessage({ kind: "failure", reason: `the bridge did not load: ${reasonOf(error)}` }),
  )
  .catch((error: unknown) => postMessage({ kind: "failure", reason: `the scene's Worker failed: ${reasonOf(error)}` }));
