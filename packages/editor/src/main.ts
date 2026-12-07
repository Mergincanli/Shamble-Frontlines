// The level tool's page (EDITOR_V2.md section 8, L1, L2, E2 and E2b): it marks the page as the tool's, hands the page to
// the tool itself (page/tool.ts: its bar, views, inspector and status line; with `#measure` or `#measure-2048`, a
// generated level drawn every frame for the readout, view/measure.ts), and plays the build's own content in a
// tab of its own page (L2's Play button, a placeholder in the tool's bar: E3 hands the document's play copy). Opened
// with `#play` (open.ts), the page is that tab: only then does it load the game's start (`@shamble/client/start`), so
// the tool's own page keeps its look and loads no game (play.spec.ts holds its requests before Play), and it takes
// its level from the page that opened it (take.ts). The play tab is this very page: the tool's own markup and views
// stay behind `tool()`, and so do its styles' effects (the page links page/tool.css on both routes, but each of its
// rules is scoped to classes only the tool's layout sets: play.spec.ts holds that none matches in the play tab); the
// `#play` fragment is the tab's alone, and the tool's query goes with it (open.ts). A development build writes the
// page beside the player's page, a production build never (packages/client/scripts/build.mjs, and the tool's checks
// in build-checks.mjs). Text is set as text, never as markup.
import { judgeBundle } from "@shamble/client/verdict";
import { startTool } from "./page/tool.ts";
import { endPlay } from "./play/end.ts";
import { openPlay, PLAY_HASH, PLAY_TITLE } from "./play/open.ts";
import { takeBundle } from "./play/take.ts";
import { MEASURE_ROUTES, measureText } from "./view/measure.ts";

// Written into the code by the build, as for the game's own page (vite.config.mjs, `define`).
declare const __SHAMBLE_DEVTOOLS__: boolean;
declare const __SHAMBLE_COMMIT__: string;

/** The tool's mark on its page. The build checks look for it in the built files (build-checks.mjs, `TOOL_MARK`). */
export const TOOL_MARK = "shamble-level-tool";

document.documentElement.dataset["tool"] = TOOL_MARK;
const notice = document.getElementById("notice");
const status = document.getElementById("status");
if (location.hash === PLAY_HASH) play();
else tool();

/** The tool's own page: the tool itself, and the Play button in its bar, on once the build's content is in hand. */
function tool(): void {
  if (notice !== null) notice.hidden = true;
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Play";
  button.title = PLAY_TITLE;
  button.disabled = true;
  const words = document.createElement("p");
  words.id = "play-status";
  const toolPage = startTool(window, [button, words], status, __SHAMBLE_COMMIT__);
  // The measure routes (view/measure.ts): a generated level opened before the content's fetch answers, which keeps it
  // when it comes, and both views drawn every frame for the readout.
  const mix = MEASURE_ROUTES.get(location.hash);
  if (mix !== undefined) toolPage.measure(measureText(mix));
  // The browser tests' ways in, on a development build's tool page alone: to the game's check (E2, step 1; the page's
  // own button, "Check in game", runs the same door), and to what the views read, for the leak check and the 3D cases.
  if (__SHAMBLE_DEVTOOLS__) Object.assign(window, { __shambleJudge: judgeBundle, __shambleViews: { read: () => toolPage.views(), project: toolPage.project } });
  const page = {
    // The bar keeps Play's words to one row and cuts a long one short (page/tool.css), so its title holds it whole.
    say: (text: string): void => {
      words.textContent = text;
      words.title = text;
    },
    enable: (on: boolean): void => {
      button.disabled = !on;
    },
  };
  // The placeholder's level: the build's own content beside this page, fetched once and kept for every play.
  fetch("./content.json")
    .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(`content.json answered ${response.status}`))))
    .then(
      (bundle) => {
        button.addEventListener("click", () => openPlay(window, bundle, page));
        button.disabled = false;
        toolPage.take(bundle);
      },
      (error: unknown) => {
        const problem = error instanceof Error ? error.message : String(error);
        page.say(`The build's content did not load, so Play stays off: ${problem}`);
        toolPage.missing(problem);
      },
    );
}

/** The play tab: the game's start loaded, then the level taken from the page that opened the tab. */
function play(): void {
  if (status !== null) status.hidden = true;
  const say = (text: string): void => {
    if (notice === null) return;
    notice.textContent = text;
    notice.hidden = false;
  };
  // The browser test's way to end play (the advisor agent's condition 12 on L2): a development build's play tab alone.
  if (__SHAMBLE_DEVTOOLS__) (window as unknown as { __shambleEndPlay: () => void }).__shambleEndPlay = () => endPlay(window);
  import("@shamble/client/start").then(
    (start) =>
      takeBundle(window, start, {
        say,
        canvas: () => {
          const canvas = document.createElement("canvas");
          canvas.id = "view";
          document.body.append(canvas);
        },
      }),
    (error: unknown) => say(`The game did not load: ${error instanceof Error ? error.message : String(error)}`),
  );
}
