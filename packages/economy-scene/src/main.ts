// The economy scene's page (Mustafa's paste of 2026-12-06): the rules of the core loop as they are, through a Wasm
// bridge of the scene's own (crates/economy-bridge) that its own Worker runs (worker.ts); the page never touches the
// WebAssembly. A development build writes the page beside the player's page, a production build never
// (packages/client/scripts/build.mjs, and the scene's checks in build-checks.mjs). It shows the test bench as the rules
// see it (the map from above, the harvesters, the buildings and their health, the money and its moves) and sends the
// viewer's asks: where he stands, a buy at the terminal, the action key, the damage lever. Text is set as text, never
// as markup, and no style is set from script: classes only.
import "./economy.css";
import { menuOf } from "./buy-menu.ts";
import { holdKey } from "./controls.ts";
import { keepLast, type Move, moveLine, movesOf } from "./money.ts";
import { paint, planOps } from "./plan.ts";
import { isWorkerToPage, type PageToWorker, type SceneMap, type SceneView, STARTING, STOPPED, UNREAD, words } from "./view.ts";
import { placeName, refusalWords } from "./words.ts";
import SceneWorker from "./worker.ts?worker";

/** The scene's mark on its page. The build checks look for it in the built files (build-checks.mjs, `SCENE_MARK`). */
export const SCENE_MARK = "shamble-economy-scene";

document.documentElement.dataset["scene"] = SCENE_MARK;
const notice = document.getElementById("notice");
const status = document.getElementById("status");
if (notice !== null) notice.hidden = true;

/** The page's element of id `id`, of the kind `kind`; the frame (economy.html) has each. */
function part<T extends HTMLElement>(id: string, kind: new () => T): T {
  const found = document.getElementById(id);
  if (!(found instanceof kind)) throw new Error(`the page has no ${id}`);
  return found;
}

function say(text: string): void {
  if (status !== null) status.textContent = text;
}

function button(text: string, label: string, click: () => void): HTMLButtonElement {
  const made = document.createElement("button");
  made.type = "button";
  made.textContent = text;
  made.setAttribute("aria-label", label);
  made.addEventListener("click", click);
  return made;
}

say(STARTING);
const plan = part("plan", HTMLCanvasElement);
const places = part("places", HTMLDivElement);
const menu = part("menu", HTMLElement);
const buildings = part("buildings", HTMLUListElement);
const movesList = part("moves", HTMLOListElement);
const worker = new SceneWorker();
const send = (message: PageToWorker) => worker.postMessage(message);
let readouts: HTMLSpanElement[] = [];
let moves: Move[] = [];

/** The stand buttons and the building rows, once, from the map. */
function build(map: SceneMap): void {
  places.replaceChildren(...map.places.map((_, place) => button(placeName(place), `Stand at ${placeName(place)}`, () => send({ kind: "stand", place }))));
  readouts = Array.from({ length: map.buildings }, () => document.createElement("span"));
  buildings.replaceChildren(
    ...readouts.map((readout, building) => {
      const row = document.createElement("li");
      row.append(readout, button("Damage", `Damage building ${building + 1}`, () => send({ kind: "damage", building })));
      return row;
    }),
  );
  part("hold", HTMLParagraphElement).textContent = `Hold E at a building's core to build a repair bot for ${map.repairBotPrice} credits.`;
}

/** The view on the page: the plan at the device's pixel ratio, the place, the menu, the buildings and the money. */
function show(map: SceneMap, view: SceneView): void {
  const ratio = window.devicePixelRatio || 1;
  const [width, height] = [Math.round(plan.clientWidth * ratio), Math.round(plan.clientHeight * ratio)];
  if (plan.width !== width || plan.height !== height) [plan.width, plan.height] = [width, height];
  const context = plan.getContext("2d");
  if (context !== null) {
    context.lineWidth = ratio;
    paint(context, planOps(map, view, { width, height, ratio }));
  }
  [...places.children].forEach((stand, place) => {
    stand.classList.toggle("here", place === view.place);
    stand.setAttribute("aria-pressed", String(place === view.place));
  });
  const shown = menuOf(view);
  menu.hidden = !shown.open;
  part("price", HTMLParagraphElement).textContent = shown.price;
  part("full", HTMLParagraphElement).textContent = shown.full;
  part("buy-refusal", HTMLParagraphElement).textContent = shown.refusal;
  view.buildings.forEach(({ health, bots }, building) => {
    const readout = readouts[building];
    if (readout !== undefined) readout.textContent = `Building ${building + 1}: health ${health} of ${map.buildingMax}, ${bots} repair ${bots === 1 ? "bot" : "bots"}`;
  });
  part("hold-refusal", HTMLParagraphElement).textContent = view.lastAsk === "hold" ? refusalWords(view.refusal) : "";
  moves = keepLast(moves, movesOf(view.events));
  movesList.replaceChildren(
    ...moves.map((move) => {
      const line = document.createElement("li");
      line.textContent = moveLine(move);
      return line;
    }),
  );
}

let map: SceneMap | undefined;
part("buy", HTMLButtonElement).addEventListener("click", () => send({ kind: "buy" }));
worker.addEventListener("message", (event: MessageEvent<unknown>) => {
  const message = event.data;
  if (!isWorkerToPage(message)) return say(UNREAD);
  say(words(message));
  if (message.kind === "map") {
    map = message;
    build(message);
  } else if (message.kind === "view" && map !== undefined) show(map, message);
});
worker.addEventListener("error", () => say(STOPPED));
holdKey(window, (on) => send({ kind: "hold", on }));
