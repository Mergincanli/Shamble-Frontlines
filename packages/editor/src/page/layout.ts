// The tool's layout (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The page"): one bar (the tools Select, Box, Ramp
// and Spawn, E3b; Undo and Redo; New, Gym (E4), Range (E5), Open and Copy; Check in game; Pawn (E4), pressed while the test pawn
// shows; the snap, on or off, its step typed in a box or picked from
// the presets the page hands in, plan-snap; and Play with its words, wired by the page since E3), the plan view on the
// left, the 3D view in the middle (E2b; a line in its place when three's renderer does
// not start; the readout in its corner), the inspector on the right, and the status line under them; the plan view's
// label, beside the cursor while the mouse draws, moves or resizes; two boxes over the page, one to paste a level's text
// into for Open, one holding the level's text when the browser keeps the clipboard closed; and the layer his
// right-click menu stands on (E3, page/menu.ts fills it).
// Made with DOM calls, every text set as text (CLAUDE.md; the build's scan, build-checks.mjs, MARKUP_SINKS); styled by
// classes from tool.css alone, never an inline style (the page's policy, style-src 'self', serve.mjs).
import type { ToolName } from "../view/plan.ts";

/** A box over the page: its text and its buttons. */
export interface Over {
  readonly root: HTMLElement;
  readonly text: HTMLTextAreaElement;
  readonly close: HTMLButtonElement;
}

/** The page's parts, as the tool wires them. */
export interface Layout {
  readonly tools: Readonly<Record<ToolName, HTMLButtonElement>>;
  readonly undo: HTMLButtonElement;
  readonly redo: HTMLButtonElement;
  readonly fresh: HTMLButtonElement;
  /** The metrics gym, off until the build's movement table reads (the page sets its title). */
  readonly gym: HTMLButtonElement;
  /** The shooting range (E5), a level the tool makes; never off. */
  readonly range: HTMLButtonElement;
  readonly open: HTMLButtonElement;
  readonly copy: HTMLButtonElement;
  readonly check: HTMLButtonElement;
  /** The test pawn shown or hidden, off until the build's movement table reads (the page sets its title and its pressed state). */
  readonly pawn: HTMLButtonElement;
  /** The snap: on or off, the step typed in metres, and the list of presets that sets the step. */
  readonly snapOn: HTMLInputElement;
  readonly snapStep: HTMLInputElement;
  readonly snapPresets: HTMLSelectElement;
  /** Play and its words, the line beside it in the bar (the page sets its title and its words). */
  readonly play: HTMLButtonElement;
  readonly playWords: HTMLElement;
  /** The layer over the window his right-click menu stands on, hidden until it opens. */
  readonly menu: HTMLElement;
  readonly plan: HTMLCanvasElement;
  /** The plan view's label beside the cursor (view/plan.ts). */
  readonly planLabel: HTMLElement;
  /** The 3D view's canvas (view/scene3d.ts), the line that says why when it does not start, and the readout in its corner (view/readout.ts). */
  readonly scene: HTMLCanvasElement;
  readonly sceneLine: HTMLElement;
  readonly readout: HTMLElement;
  readonly inspector: HTMLElement;
  readonly status: HTMLElement;
  /** The box Open reads: its text, its button that opens the text, and its close button. */
  readonly openBox: Over & { readonly take: HTMLButtonElement };
  /** The box Copy fills when the browser keeps the clipboard closed. */
  readonly copyBox: Over;
}

/**
 * Builds the page's parts into `document`'s body; `status` is the page's own status line, moved under the views, and
 * `presets` the snap steps the list offers, in metres.
 */
export function buildLayout(document: Document, status: HTMLElement | null, presets: readonly number[]): Layout {
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = ""): HTMLElementTagNameMap[K] => {
    const element = document.createElement(tag);
    if (className !== "") element.className = className;
    if (text !== "") element.textContent = text;
    return element;
  };
  const button = (text: string, title = ""): HTMLButtonElement => {
    const made = make("button", "", text);
    made.type = "button";
    if (title !== "") made.title = title;
    return made;
  };
  const group = (...parts: HTMLElement[]): HTMLElement => {
    const made = make("div", "group");
    made.append(...parts);
    return made;
  };

  const tools = {
    select: button("Select", "Select, move and resize (V)"),
    box: button("Box", "Draw a box (B)"),
    ramp: button("Ramp", "Draw a ramp (R)"),
    spawn: button("Spawn", "Place a spawn where you let go (S)"),
  };
  const undo = button("Undo", "Undo (Ctrl+Z)");
  const redo = button("Redo", "Redo (Ctrl+Shift+Z or Ctrl+Y)");
  const fresh = button("New", "A new, empty level");
  const gym = button("Gym");
  gym.disabled = true;
  const range = button("Range", "A new level for aim and shooting tests: lanes, high ground, shelves, cover walls and a window");
  const open = button("Open", "Open a level's text");
  const copy = button("Copy", "Copy the level's text");
  const check = button("Check in game", "The game's own start judges the level");
  const pawn = button("Pawn");
  pawn.disabled = true;
  // The checkbox named by its label, the box and the list by their own names: three names that each begin "Snap".
  const snapOn = make("input");
  snapOn.type = "checkbox";
  snapOn.checked = true;
  const snapName = make("label", "snap-on");
  snapName.title = "Snap on or off (G); Alt held during a drag does the other";
  snapName.append(snapOn, make("span", "", "Snap"));
  const snapStep = make("input", "snap-step");
  snapStep.type = "text";
  snapStep.inputMode = "decimal";
  snapStep.autocomplete = "off";
  snapStep.spellcheck = false;
  snapStep.setAttribute("aria-label", "Snap step");
  snapStep.title = "The snap step in metres, 0.001 to 10: type one and press Enter, or pick a preset ([ finer, ] coarser)";
  const snapPresets = make("select");
  snapPresets.setAttribute("aria-label", "Snap presets");
  snapPresets.title = "Preset snap steps";
  const unpicked = make("option", "", "Presets");
  unpicked.value = "";
  snapPresets.append(unpicked);
  for (const step of presets) {
    const option = make("option", "", `${step} m`);
    option.value = String(step);
    snapPresets.append(option);
  }
  const snapping = make("div", "group snap");
  snapping.append(snapName, snapStep, make("span", "unit", "m"), snapPresets);
  const play = button("Play");
  play.disabled = true;
  const playWords = make("p");
  playWords.id = "play-status";
  const playing = make("div", "group play");
  playing.append(play, playWords);
  const bar = make("header", "bar");
  bar.append(group(tools.select, tools.box, tools.ramp, tools.spawn), group(undo, redo), group(fresh, gym, range, open, copy), group(check), group(pawn), snapping, playing);

  const plan = make("canvas", "plan");
  plan.setAttribute("aria-label", "Plan view");
  const pane = make("section", "scene");
  pane.setAttribute("aria-label", "3D view");
  const scene = make("canvas");
  const sceneLine = make("p", "scene-line");
  sceneLine.hidden = true;
  const readout = make("p", "readout");
  pane.append(scene, sceneLine, readout);
  const inspector = make("aside", "inspector");
  inspector.setAttribute("aria-label", "Inspector");
  const views = make("main", "views");
  views.append(plan, pane, inspector);
  // Read by sight beside the cursor; the same numbers stand in the inspector.
  const planLabel = make("p", "plan-label");
  planLabel.hidden = true;
  planLabel.setAttribute("aria-hidden", "true");

  const line = status ?? make("p");
  line.id = "status";
  line.className = "status";
  line.setAttribute("role", "status");
  line.hidden = false;

  const over = (heading: string, words: string, label: string): Over & { readonly buttons: HTMLElement } => {
    const box = make("div", "over");
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", heading);
    const text = make("textarea");
    text.spellcheck = false;
    text.setAttribute("aria-label", label);
    const close = button("Close");
    const buttons = make("div", "group");
    buttons.append(close);
    box.append(make("h2", "", heading), make("p", "", words), text, buttons);
    return { root: box, text, close, buttons };
  };
  const opening = over("Open a level", "Paste a level's text here, then press Open this text.", "The level's text to open");
  const take = button("Open this text");
  opening.buttons.prepend(take);
  const copying = over("The level's text", "Select it all and copy it with Ctrl+C.", "The level's text");
  copying.text.readOnly = true;

  // tool.css's rules hold only under these two classes, which the play tab, the same page, never gets.
  document.documentElement.classList.add("level-tool-page");
  // Last in the root, so it stands over every part of the page while it is open.
  const menu = make("div", "menu-layer");
  menu.hidden = true;
  const root = make("div", "level-tool");
  root.append(bar, views, line, planLabel, opening.root, copying.root, menu);
  document.body.append(root);
  return {
    tools,
    undo,
    redo,
    fresh,
    gym,
    range,
    open,
    copy,
    check,
    pawn,
    snapOn,
    snapStep,
    snapPresets,
    play,
    playWords,
    menu,
    plan,
    planLabel,
    scene,
    sceneLine,
    readout,
    inspector,
    status: line,
    openBox: { root: opening.root, text: opening.text, close: opening.close, take },
    copyBox: { root: copying.root, text: copying.text, close: copying.close },
  };
}
