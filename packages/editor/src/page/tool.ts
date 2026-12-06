// The level tool's page (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The page", "No step loses work" and "One
// writer, one place that redraws"). The page holds one history at a time, made only through `openHistory` (files.ts),
// and every edit is that history's `run`, `undo` or `redo`; each hands back what it changed, and one function,
// `changed`, shows the change everywhere (the inspector, the plan view and the 3D view). A pick in either view
// selects through one function too, `select`. Both views draw in one frame loop (loop.ts), each only when something it
// shows changed, and the readout in the 3D view's corner shows its times, the draw calls and the build's commit name;
// the measure routes open a generated level and draw both views every frame. A refused command changes nothing, and the status line says the
// rule's own sentence. New and Open replace the history, each asking first when the level holds changes not copied,
// and so does leaving the page; the views then start again on the new level (`replace`). The page opens on the
// build's own test scene, read from the content it is handed (`take`), unless New or Open made a level before the
// content came: that level stays, and so it does when the content never comes (`missing`; security-auditor's SA-E2C-1
// on E2: no step loses work). The game check judges play copies of the level over a copy of that content the page keeps
// for itself, never the buffer Play keeps (security-auditor's C3 on E2's step 1). Text is set as text.
import { readBundle } from "@shamble/client/map";
import { judgeBundle } from "@shamble/client/verdict";
import type { ChangeRecord, Command } from "../document/commands.ts";
import type { History } from "../document/history.ts";
import { saveLevel } from "../document/level.ts";
import { PLAY_PATH, playCopy } from "../document/play-copy.ts";
import { FrameLoop } from "../view/loop.ts";
import { PlanView, type ToolName } from "../view/plan.ts";
import { turnQuarter } from "../view/plan-math.ts";
import { FrameRing, Readout } from "../view/readout.ts";
import { Scene3D, type ViewsRead } from "../view/scene3d.ts";
import { GameCheck } from "./check.ts";
import { COPIED, COPY_BY_HAND, copyLevel, NEW_OPEN, NO_CONTENT, NO_CONTENT_KEPT, NOT_SAVED, newLevelText, openFromText, SCENE_OPEN } from "./files.ts";
import { Inspector } from "./inspector.ts";
import { type KeyAction, keyAction, typing } from "./keys.ts";
import { buildLayout, type Over, SNAP_STEPS } from "./layout.ts";
import "./tool.css";

/** The page as `main.ts` hands it the build's content. */
export interface ToolPage {
  /**
   * The build's content came: the page keeps a copy of it for the game check when it reads and its test scene opens,
   * and opens that scene, unless New or Open made a level first: that level stays, as the status line does.
   */
  take(content: ArrayBuffer): void;
  /**
   * The build's content did not come: the game check stays off, the page says why, and it opens a new level, unless New
   * or Open made one first: that level stays.
   */
  missing(problem: string): void;
  /** The measure routes (main.ts): `text` opened as the level, as Open opens one with nothing to ask, and both views drawn every frame. */
  measure(text: string): void;
  /** For the development hook alone (main.ts): what the 3D view reads, the frames in which both views drew, the times the ring holds. */
  views(): ViewsRead & { readonly everyDrew: number; readonly times: number };
  /** For the development hook alone: a point of the world where the 3D view shows it on the page. */
  project(point: readonly [number, number, number]): [number, number];
}

/** Builds the tool's page in `view`; `play` holds L2's Play button and its line, `status` the page's status line, `commit` the build's commit name. */
export function startTool(view: Window, play: readonly HTMLElement[], status: HTMLElement | null, commit: string): ToolPage {
  const layout = buildLayout(view.document, status);
  layout.play.append(...play);
  let history: History | null = null;
  let built: Uint8Array | null = null;
  let selected: string | null = null;
  let tool: ToolName = "select";
  let snapAt = SNAP_STEPS.indexOf(0.5);
  // The status line says the last word: a sentence, or the game check's line for the level as it stands.
  let word: { readonly kind: "text"; readonly text: string } | { readonly kind: "check" } = { kind: "text", text: "" };
  // A verdict that comes in is the last word.
  const gameCheck = new GameCheck(judgeBundle, () => {
    word = { kind: "check" };
    showStatus();
  });
  const inspector = new Inspector(layout.inspector, { run, say });
  const ring = new FrameRing();
  const readout = new Readout(layout.readout, ring, commit, (write, ms) => void view.setTimeout(write, ms));
  // Its views are called only in a frame, after both are made.
  const loop = new FrameLoop(view, [(always) => plan.frame(always), (always) => scene.frame(always)], ring, (now) => readout.show(scene.draws, now));
  const wake = (): void => loop.wake();
  const plan = new PlanView(layout.plan, layout.planLabel, { run, select, wake, tool: () => tool, step: () => SNAP_STEPS[snapAt] ?? 0.5 });
  const scene = new Scene3D(layout.scene, layout.sceneLine, { select, wake });

  function showStatus(): void {
    layout.status.textContent = word.kind === "text" ? word.text : history === null ? "" : gameCheck.sentence(history);
  }

  function say(text: string): void {
    word = { kind: "text", text };
    showStatus();
  }

  function showBar(): void {
    for (const name of ["select", "box", "ramp"] as const) layout.tools[name].setAttribute("aria-pressed", String(name === tool));
    layout.undo.disabled = (history?.undoCount ?? 0) === 0;
    layout.redo.disabled = (history?.redoCount ?? 0) === 0;
    layout.copy.disabled = history === null;
    layout.check.disabled = history === null || built === null;
    layout.snap.value = String(SNAP_STEPS[snapAt] ?? 0.5);
    // The plan view's grid follows the snap step, and its handles and cursor the tool.
    plan.redraw();
  }

  /** Shows what a run, an undo or a redo changed; the status line turns to the game check's line. */
  function changed(changes: readonly ChangeRecord[]): void {
    if (history === null || changes.length === 0) return;
    if (selected !== null && !history.level.shapes.some(({ id }) => id === selected)) selected = null;
    inspector.show(history.level, selected);
    plan.show(history.level, selected);
    scene.show(history.level, selected, changes);
    word = { kind: "check" };
    showBar();
    showStatus();
  }

  /** Runs a command on the level, and says whether the level took it. */
  function run(command: Command): boolean {
    if (history === null) return false;
    const ran = history.run(command);
    if (ran.ok) changed(ran.changes);
    else say(ran.problem);
    return ran.ok;
  }

  /** Selects the shape with that id, or the level's bounds with null: the inspector and both views show it. */
  function select(id: string | null): void {
    if (history === null) return;
    selected = id !== null && history.level.shapes.some((shape) => shape.id === id) ? id : null;
    inspector.show(history.level, selected);
    plan.show(history.level, selected);
    scene.show(history.level, selected);
  }

  /**
   * A new history in place of the old: a check still running is called off, nothing stays selected, and the corner's
   * times start afresh, since a level's first frame leaves one slow gap and the dash hides one alone (LOOP-LOAD).
   */
  function replace(next: History, sentence: string): void {
    gameCheck.cancel();
    history = next;
    selected = null;
    loop.restart();
    inspector.show(next.level, null);
    plan.reset(next.level);
    scene.reset(next.level);
    say(sentence);
    showBar();
  }

  /** Whether the level may be replaced: it holds no change that is not copied, or he says so. */
  const mayLeave = (): boolean => history === null || history.isSaved() || view.confirm(NOT_SAVED);

  function fresh(): void {
    if (!mayLeave()) return;
    const opened = openFromText(newLevelText());
    if (opened.ok) replace(opened.history, NEW_OPEN);
  }

  /** The text of the open box opened; a text that is no level stays in the box, the reason in the status line. */
  function openTaken(): void {
    const opened = openFromText(layout.openBox.text.value);
    if (!opened.ok) return say(opened.problem);
    if (!mayLeave()) return;
    close(layout.openBox);
    layout.openBox.text.value = "";
    replace(opened.history, opened.sentence);
  }

  async function copy(): Promise<void> {
    const copied = history;
    if (copied === null) return;
    const [text, state] = [saveLevel(copied.level), copied.state];
    if ((await copyLevel(text, view.navigator.clipboard)) === "copied") {
      // Saved only if the level is still the one copied.
      if (history === copied && copied.state === state) copied.markSaved();
      return say(COPIED);
    }
    layout.copyBox.text.value = text;
    show(layout.copyBox);
    layout.copyBox.text.select();
    say(COPY_BY_HAND);
  }

  function check(): void {
    if (history === null || built === null) return;
    const copied = playCopy(built, history.level);
    if (!copied.ok) return say(copied.problem);
    gameCheck.run(history, copied.value);
    word = { kind: "check" };
    showStatus();
  }

  function show(over: Over): void {
    over.root.hidden = false;
    over.text.focus();
  }

  function close(over: Over): void {
    over.root.hidden = true;
  }

  function act(action: KeyAction): void {
    switch (action) {
      case "select":
      case "box":
      case "ramp":
        tool = action;
        return showBar();
      case "undo":
        return changed(history?.undo() ?? []);
      case "redo":
        return changed(history?.redo() ?? []);
      case "remove":
        if (selected !== null) run({ kind: "remove", list: "shapes", id: selected });
        return;
      case "finer":
        snapAt = Math.max(0, snapAt - 1);
        return showBar();
      case "coarser":
        snapAt = Math.min(SNAP_STEPS.length - 1, snapAt + 1);
        return showBar();
      // The selected ramp turned a quarter clockwise as the plan view shows it, its footprint kept; a box stays.
      case "turn": {
        const shape = history?.level.shapes.find(({ id }) => id === selected);
        if (shape?.type === "ramp") run({ kind: "change", list: "shapes", id: shape.id, value: { ...shape, rises_toward: turnQuarter(shape.rises_toward) } });
        return;
      }
      case "frame":
        plan.frameLevel();
        return scene.frameLevel();
      case "cancel":
        return plan.cancel();
    }
  }

  for (const name of ["select", "box", "ramp"] as const) layout.tools[name].addEventListener("click", () => act(name));
  layout.undo.addEventListener("click", () => act("undo"));
  layout.redo.addEventListener("click", () => act("redo"));
  layout.fresh.addEventListener("click", fresh);
  layout.open.addEventListener("click", () => show(layout.openBox));
  layout.openBox.take.addEventListener("click", openTaken);
  layout.copy.addEventListener("click", () => void copy());
  layout.check.addEventListener("click", check);
  layout.snap.addEventListener("change", () => {
    const at = SNAP_STEPS.indexOf(Number(layout.snap.value));
    if (at >= 0) snapAt = at;
    showBar();
  });
  for (const over of [layout.openBox, layout.copyBox]) {
    over.close.addEventListener("click", () => close(over));
    over.root.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close(over);
    });
  }
  // His own copy from the box counts as copied when it takes the whole of the level's text as it stands.
  layout.copyBox.text.addEventListener("copy", () => {
    const { text } = layout.copyBox;
    const whole = text.selectionStart === 0 && text.selectionEnd === text.value.length;
    if (history === null || !whole || text.value !== saveLevel(history.level)) return;
    history.markSaved();
    say(COPIED);
  });
  view.addEventListener("keydown", (event) => {
    if (typing(event.target) || !layout.openBox.root.hidden || !layout.copyBox.root.hidden) return;
    const action = keyAction(event);
    if (action === null) return;
    event.preventDefault();
    act(action);
  });
  view.addEventListener("beforeunload", (event) => {
    if (history === null || history.isSaved()) return;
    event.preventDefault();
    // For browsers that still read it (MDN, "beforeunload event").
    event.returnValue = true;
  });
  showBar();

  // The content may come after New or Open made a level (SA-E2C-1): that level is never replaced unasked. Whichever
  // comes first, the content keeps for the check by one reading, the bundle read and its scene opened.
  function missing(problem: string): void {
    if (history !== null) return say(`${NO_CONTENT_KEPT}${problem}`);
    const opened = openFromText(newLevelText());
    if (opened.ok) replace(opened.history, `${NO_CONTENT}${problem}`);
  }

  function take(content: ArrayBuffer): void {
    built = new Uint8Array(content.slice(0));
    const files = readBundle(built);
    const scene = files.ok ? files.value.get(PLAY_PATH) : undefined;
    const opened = scene === undefined ? null : openFromText(scene);
    if (opened?.ok === true) return history === null ? replace(opened.history, SCENE_OPEN) : showBar();
    built = null;
    missing(!files.ok ? files.problem : opened === null ? `it holds no ${PLAY_PATH}` : opened.ok ? "" : opened.problem);
  }

  function measure(text: string): void {
    const opened = openFromText(text);
    if (!opened.ok) return say(opened.problem);
    replace(opened.history, opened.sentence);
    loop.always();
  }

  return { take, missing, measure, views: () => ({ ...scene.read(), everyDrew: loop.everyDrew, times: ring.count }), project: (point) => scene.project(point) };
}
