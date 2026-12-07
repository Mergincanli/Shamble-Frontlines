// The economy scene's page (Mustafa's paste of 2026-12-06): the rules of the core loop as they are, through a Wasm
// bridge of the scene's own (crates/economy-bridge) that its own Worker runs (worker.ts); the page never touches the
// WebAssembly. A development build writes the page beside the player's page, a production build never
// (packages/client/scripts/build.mjs, and the scene's checks in build-checks.mjs). This first step shows the rules'
// clock and the viewer's money; the test bench (the harvester, the buildings and their health) and the buy menu come
// with the scene's next step. Text is set as text, never as markup.
import { isWorkerToPage, STARTING, STOPPED, UNREAD, words } from "./view.ts";
import SceneWorker from "./worker.ts?worker";

/** The scene's mark on its page. The build checks look for it in the built files (build-checks.mjs, `SCENE_MARK`). */
export const SCENE_MARK = "shamble-economy-scene";

document.documentElement.dataset["scene"] = SCENE_MARK;
const notice = document.getElementById("notice");
const status = document.getElementById("status");
if (notice !== null) notice.hidden = true;

function say(text: string): void {
  if (status !== null) status.textContent = text;
}

say(STARTING);
const worker = new SceneWorker();
worker.addEventListener("message", (event: MessageEvent<unknown>) => say(isWorkerToPage(event.data) ? words(event.data) : UNREAD));
worker.addEventListener("error", () => say(STOPPED));
