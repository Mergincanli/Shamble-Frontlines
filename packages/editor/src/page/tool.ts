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
// for itself (security-auditor's C3 on E2's step 1), and so does Play since E3: the bar's Play plays the level as it
// stands, his right-click menu's "Play from here" plays it with its first spawn standing where he right-clicked
// (document/play-copy.ts, `playFrom`), each in the play tab (play/open.ts), with a fresh buffer each click, made and
// handed over in the click itself so the browser counts the tab as asked for. Play and the menu's item are on only
// while the content is in hand, a level is open and no play tab is open, one state for both. And E4: the content's one
// movement table, read once as it comes (document/table.ts), sizes the metrics gym, which Gym opens as New opens its
// level (document/gym.ts), and the test pawn (view/pawn.ts), which P and the bar's Pawn show and hide; both are off,
// their titles saying why, until the table reads. The pawn is the page's helper, never the level's: no command and no
// undo step; it is stood again on the level after every change and kept across a new level, held into its bounds, and
// a later show finds it where it was. E4b: the sketch he chooses under the helpers (page/sketch.ts, view/underlay.ts) lies
// under the plan view, fitted into the bounds when it comes; its bitmap is the holder's alone (`Sketch`), so none closed
// is ever drawn; the page's like the pawn, never the level's. E5: Range opens the shooting range (document/range.ts) as
// Gym opens its gym; it needs no table, so it is never off. Text is set as text.
import { type Movement, readBundle } from "@shamble/client/map";
import { judgeBundle } from "@shamble/client/verdict";
import type { ChangeRecord, Command } from "../document/commands.ts";
import { gymText, gymWords } from "../document/gym.ts";
import type { History } from "../document/history.ts";
import { type LevelView, saveLevel } from "../document/level.ts";
import { firstSpawn, PLAY_PATH, playCopy, playFrom } from "../document/play-copy.ts";
import { RANGE_WORDS, rangeText } from "../document/range.ts";
import { held, type Selection, shapeOf, spawnOf } from "../document/selection.ts";
import { tableOf } from "../document/table.ts";
import { openPlay, PLAY_TITLE } from "../play/open.ts";
import { FrameLoop } from "../view/loop.ts";
import { pawnHeld, type PawnView, pawnWords, type Point3 } from "../view/pawn.ts";
import { PlanView, type ToolName } from "../view/plan.ts";
import { turnQuarter } from "../view/plan-math.ts";
import { FrameRing, Readout } from "../view/readout.ts";
import { Scene3D, type ViewsRead } from "../view/scene3d.ts";
import { quarterClockwise } from "../view/spawn-drag.ts";
import { fitUnderlay, type Placement, type Underlay } from "../view/underlay.ts";
import { GameCheck } from "./check.ts";
import { COPIED, COPY_BY_HAND, copyLevel, NEW_OPEN, NO_CONTENT, NO_CONTENT_KEPT, NOT_SAVED, newLevelText, openFromText, SCENE_OPEN } from "./files.ts";
import { Helpers } from "./helpers.ts";
import { Inspector } from "./inspector.ts";
import { type KeyAction, keyAction, typing } from "./keys.ts";
import { buildLayout, type Over } from "./layout.ts";
import { type MenuOffer, PlayMenu } from "./menu.ts";
import { Sketch, SKETCH_REMOVED, sketchIn } from "./sketch.ts";
import { readStep, SNAP_STEPS, STEP_RANGE, stepNear } from "./snap.ts";
import "./tool.css";

/** Why Play and the menu's item are off, in fixed words: the content not yet in hand, not loaded (its problem follows), a play tab open. */
export const PLAY_WAITS = "Play waits for the build's content.";
export const NO_PLAY = "The build's content did not load, so Play stays off: ";
export const PLAY_OPEN = "A play tab is open: close it first.";
/** The menu's line for a level with no spawn (only an opened level can be one): it plays as it is, for the game to say why it will not. */
export const NO_SPAWN = "The level holds no spawn: the game's start says why it will not play.";
/** Why the pawn and Gym are off, in fixed words: the build's movement table not yet read, or not read (its problem follows). */
export const PAWN_WAITS = "The pawn and the gym wait for the build's movement table.";
export const NO_PAWN = "The build's movement table did not read, so the pawn and the gym stay off: ";
/** Gym's and Pawn's titles while they are on. */
const GYM_TITLE = "A new level of steps and ledges at and just past his limits, made from the build's movement table";
const PAWN_TITLE = "Show or hide a test pawn of his size, from the build's movement table (P)";

/** The menu's line: where he will stand, from the spawn "Play from here" moves (its numbers on the millimetre). */
export const standingLine = (at: readonly [number, number, number]): string => `From x ${at[0].toFixed(3)} m, z ${at[2].toFixed(3)} m, standing at ${at[1].toFixed(3)} m.`;

/** The page as `main.ts` hands it the build's content. */
export interface ToolPage {
  /**
   * The build's content came: the page keeps a copy of it for the game check when it reads and its test scene opens,
   * and opens that scene, unless New or Open made a level first: that level stays, as the status line does. Its movement
   * table is read for the gym and the pawn whenever the bundle reads.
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

/** Builds the tool's page in `view`; `status` is the page's status line, `commit` the build's commit name. */
export function startTool(view: Window, status: HTMLElement | null, commit: string): ToolPage {
  const layout = buildLayout(view.document, status, SNAP_STEPS);
  layout.play.title = PLAY_TITLE;
  let history: History | null = null;
  let built: Uint8Array | null = null;
  // Why the content is not in hand once its fetch failed, for Play's words and the menu's line; and whether a play tab is open.
  let contentProblem: string | null = null;
  let playing = false;
  // The content's movement table, which sizes the gym and the pawn; or why it is not in hand, once the content came with
  // none that reads, or did not come.
  let table: Movement | null = null;
  let tableProblem: string | null = null;
  // The test pawn: where it stands, kept while it is hidden, and whether it shows.
  let pawnPoint: Point3 | null = null;
  let pawnShown = false;
  // The sketch under the plan view, kept across a new level: its bitmap, the holder's alone, and where it lies.
  const sketch = new Sketch((source, size) => (size === undefined ? view.createImageBitmap(source, { imageOrientation: "from-image" }) : view.createImageBitmap(source, { resizeWidth: size.width, resizeHeight: size.height, resizeQuality: "high" })));
  let sketchPlace: Omit<Underlay, "image"> | null = null;
  let selected: Selection | null = null;
  let tool: ToolName = "select";
  // The snap, the page's setting and never the level's: on, at 0.5 m, when the page opens; and whether the step box
  // holds text typed and not yet taken, which nothing writes over.
  let snapStep = 0.5;
  let snapOn = true;
  let stepDirty = false;
  // The status line says the last word: a sentence, or the game check's line for the level as it stands.
  let word: { readonly kind: "text"; readonly text: string } | { readonly kind: "check" } = { kind: "text", text: "" };
  // A verdict that comes in is the last word.
  const gameCheck = new GameCheck(judgeBundle, () => {
    word = { kind: "check" };
    showStatus();
  });
  const inspector = new Inspector(layout.inspector, { run, say });
  const helpers = new Helpers(layout.inspector, { chooseSketch: (file) => void chooseSketch(file), laySketch, fitSketch, removeSketch, say });
  const ring = new FrameRing();
  const readout = new Readout(layout.readout, ring, commit, (write, ms) => void view.setTimeout(() => write(view.performance.now()), ms));
  // Its views are called only in a frame, after both are made.
  const loop = new FrameLoop(view, [(always) => plan.frame(always), (always) => scene.frame(always)], ring, (now) => readout.show(scene.draws, now));
  const wake = (): void => loop.wake();
  const plan = new PlanView(layout.plan, layout.planLabel, { run, select, wake, menu: openMenu, tool: () => tool, step: () => snapStep, snaps: () => snapOn, pawn: pawnView, carryPawn, underlay: () => (sketch.image === null || sketchPlace === null ? null : { image: sketch.image, ...sketchPlace }) });
  // The 3D view picks shapes alone, by their bare ids, and marks a selected shape alone (plan-e3b section 2).
  const scene = new Scene3D(layout.scene, layout.sceneLine, { select: (id) => select(id === null ? null : { list: "shapes", id }), wake });
  const shapeSelected = (): string | null => (selected?.list === "shapes" ? selected.id : null);
  const menu = new PlayMenu(layout.menu);
  // What openPlay does on the page: Play's words, set as text with the whole sentence in their title (the bar keeps them
  // to one row, page/tool.css), and the play tab's state, from which Play and the menu's item follow.
  const playPage = {
    say: (text: string): void => {
      layout.playWords.textContent = text;
      layout.playWords.title = text;
    },
    enable: (on: boolean): void => {
      playing = !on;
      showBar();
    },
  };

  /** Why nothing plays now, or null: the content not in hand, or a play tab open. */
  function playOff(): string | null {
    if (built === null) return contentProblem === null ? PLAY_WAITS : `${NO_PLAY}${contentProblem}`;
    return playing ? PLAY_OPEN : null;
  }

  /** Why the gym and the pawn are off, or null: the table not yet read, or not read. */
  function tableOff(): string | null {
    if (table !== null) return null;
    return tableProblem === null ? PAWN_WAITS : `${NO_PAWN}${tableProblem}`;
  }

  /** The pawn as the plan view draws it, or null while it is hidden. */
  function pawnView(): PawnView | null {
    return pawnShown && table !== null && pawnPoint !== null ? { at: pawnPoint, radius: table.body_radius_m } : null;
  }

  /** The pawn stood again on the level as it now is, held into its bounds, and placed in the 3D view (the plan view reads it as it draws). */
  function standPawn(): void {
    if (history !== null && pawnPoint !== null) pawnPoint = pawnHeld(history.level, pawnPoint[0], pawnPoint[2]);
    scene.pawn(pawnView()?.at ?? null, table);
  }

  /** P and Pawn: shown first at the plan view's centre and later where it was left, its sizes in the status line; or hidden. */
  function togglePawn(): void {
    if (table === null || history === null) return;
    pawnShown = !pawnShown;
    if (pawnShown) pawnPoint ??= plan.firstPawn();
    standPawn();
    if (pawnShown) say(pawnWords(table));
    showBar();
  }

  /** The plan view's carry let go: the pawn stands at `at`, never a command. */
  function carryPawn(at: Point3): void {
    if (!pawnShown) return;
    pawnPoint = at;
    standPawn();
  }

  /** A file he chose for the sketch: read, then laid fitted into the bounds, half see-through; or why not, in the status line. */
  async function chooseSketch(file: File): Promise<void> {
    const read = await sketch.choose(file);
    if (read === null) return;
    if (!read.ok) return say(read.problem);
    if (history === null) return sketch.remove();
    sketchPlace = { ...fitUnderlay(history.level.bounds, read.sides), opacity: 0.5, sides: read.sides };
    showSketch();
    say(sketchIn(read.sides));
  }

  /** The sketch moved, sized or made more or less see-through in the helpers. */
  function laySketch(change: Partial<Placement>): void {
    if (sketchPlace === null) return;
    sketchPlace = { ...sketchPlace, ...change };
    showSketch();
  }

  /** Fit: the sketch back into the bounds by its sides, its see-through kept. */
  function fitSketch(): void {
    if (sketchPlace === null || sketch.image === null || history === null) return;
    sketchPlace = { ...sketchPlace, ...fitUnderlay(history.level.bounds, sketchPlace.sides) };
    showSketch();
  }

  /** Remove: the sketch dropped and its bitmap closed in one step, a read under way no longer wanted. */
  function removeSketch(): void {
    sketch.remove();
    sketchPlace = null;
    showSketch();
    say(SKETCH_REMOVED);
  }

  /** The sketch as it now is, in the plan view and the helpers. */
  function showSketch(): void {
    plan.redraw();
    helpers.show(sketchPlace);
  }

  /** Plays `level` in the play tab, in the click itself: its play copy over the page's own copy of the content, a fresh buffer. */
  function play(level: LevelView): void {
    if (built === null || playing) return;
    const copy = playCopy(built, level);
    if (!copy.ok) return playPage.say(copy.problem);
    openPlay(view, new TextEncoder().encode(copy.value).buffer, playPage);
  }

  /**
   * His menu at the world's (x, z), the page's (pageX, pageY): "Play from here" with the line of where he will stand,
   * read from the spawn `playFrom` moves; off, with the reason as its line, outside the bounds, without the content
   * or while a play tab is open. The focus goes back to the plan view when it closes.
   */
  function openMenu(x: number, z: number, pageX: number, pageY: number): void {
    if (history === null) return;
    const from = playFrom(history.level, x, z);
    const off = playOff();
    const moved = from.ok ? firstSpawn(from.value) : null;
    const offer: MenuOffer = !from.ok ? { line: from.problem, on: false } : off !== null ? { line: off, on: false } : { line: moved === null ? NO_SPAWN : standingLine(moved.at), on: true };
    const choose = (): void => {
      if (from.ok) play(from.value);
    };
    menu.show(pageX, pageY, offer, choose, () => layout.plan.focus({ preventScroll: true }));
  }

  function showStatus(): void {
    layout.status.textContent = word.kind === "text" ? word.text : history === null ? "" : gameCheck.sentence(history);
  }

  function say(text: string): void {
    word = { kind: "text", text };
    showStatus();
  }

  function showBar(): void {
    for (const name of ["select", "box", "ramp", "spawn"] as const) layout.tools[name].setAttribute("aria-pressed", String(name === tool));
    layout.undo.disabled = (history?.undoCount ?? 0) === 0;
    layout.redo.disabled = (history?.redoCount ?? 0) === 0;
    layout.copy.disabled = history === null;
    layout.check.disabled = history === null || built === null;
    layout.play.disabled = history === null || playOff() !== null;
    layout.gym.disabled = tableOff() !== null;
    layout.gym.title = tableOff() ?? GYM_TITLE;
    layout.pawn.disabled = tableOff() !== null;
    layout.pawn.title = tableOff() ?? PAWN_TITLE;
    layout.pawn.setAttribute("aria-pressed", String(pawnView() !== null));
    layout.snapOn.checked = snapOn;
    if (!stepDirty) layout.snapStep.value = String(snapStep);
    // The plan view's grid follows the snap step, and its handles and cursor the tool.
    plan.redraw();
  }

  /** Shows what a run, an undo or a redo changed; the status line turns to the game check's line. */
  function changed(changes: readonly ChangeRecord[]): void {
    if (history === null || changes.length === 0) return;
    selected = held(history.level, selected);
    inspector.show(history.level, selected);
    plan.show(history.level, selected);
    scene.show(history.level, shapeSelected(), changes);
    standPawn();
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

  /** Selects that shape or spawn, or the level's bounds with null: the inspector and both views show it. */
  function select(selection: Selection | null): void {
    if (history === null) return;
    selected = held(history.level, selection);
    inspector.show(history.level, selected);
    plan.show(history.level, selected);
    scene.show(history.level, shapeSelected());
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
    standPawn();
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

  /**
   * The metrics gym, opened as New opens its level: a new history, so no undo step. It is made and read first, as Open
   * reads its text, so he is asked about changes not copied only when it will open; a table that makes no gym the rules
   * take says the rule's own sentence and changes nothing.
   */
  function gym(): void {
    if (table === null) return;
    const made = gymText(table);
    const opened = made.ok ? openFromText(made.value) : made;
    if (!opened.ok) return say(opened.problem);
    if (!mayLeave()) return;
    replace(opened.history, gymWords(table));
  }

  /**
   * The shooting range (E5), opened as Gym opens its gym: made and read first, so he is asked about changes not copied
   * only when it will open; a new history, so no undo step.
   */
  function range(): void {
    const opened = openFromText(rangeText());
    if (!opened.ok) return say(opened.problem);
    if (!mayLeave()) return;
    replace(opened.history, RANGE_WORDS);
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
      case "spawn":
        tool = action;
        return showBar();
      case "undo":
        return changed(history?.undo() ?? []);
      case "redo":
        return changed(history?.redo() ?? []);
      case "remove":
        if (selected !== null) run({ kind: "remove", list: selected.list, id: selected.id });
        return;
      case "finer":
      case "coarser":
        snapStep = stepNear(snapStep, action === "finer");
        return showBar();
      case "snap":
        snapOn = !snapOn;
        return showBar();
      case "pawn":
        return togglePawn();
      // The selected ramp or spawn turned a quarter clockwise as the plan view shows it, a ramp's footprint kept; a box stays.
      case "turn": {
        const [shape, spawn] = history === null ? [] : [shapeOf(history.level, selected), spawnOf(history.level, selected)];
        if (shape?.type === "ramp") run({ kind: "change", list: "shapes", id: shape.id, value: { ...shape, rises_toward: turnQuarter(shape.rises_toward) } });
        if (spawn !== undefined) run({ kind: "change", list: "spawns", id: spawn.id, value: { ...spawn, facing_deg: quarterClockwise(spawn.facing_deg) } });
        return;
      }
      case "frame":
        plan.frameLevel();
        return scene.frameLevel();
      case "cancel":
        return plan.cancel();
    }
  }

  for (const name of ["select", "box", "ramp", "spawn"] as const) layout.tools[name].addEventListener("click", () => act(name));
  layout.undo.addEventListener("click", () => act("undo"));
  layout.redo.addEventListener("click", () => act("redo"));
  layout.fresh.addEventListener("click", fresh);
  layout.gym.addEventListener("click", gym);
  layout.range.addEventListener("click", range);
  layout.open.addEventListener("click", () => show(layout.openBox));
  layout.openBox.take.addEventListener("click", openTaken);
  layout.copy.addEventListener("click", () => void copy());
  layout.check.addEventListener("click", check);
  layout.pawn.addEventListener("click", togglePawn);
  layout.play.addEventListener("click", () => {
    if (history !== null) play(history.level);
  });
  layout.snapOn.addEventListener("change", () => {
    snapOn = layout.snapOn.checked;
    showBar();
  });
  // The step box, by the inspector's pattern: typing marks it; Enter takes its text and Escape drops it, each giving the
  // keys back to the plan view; the focus leaving it with text typed takes it. A text that is no step puts back the
  // step in use, and the status line says why.
  const takeStep = (): void => {
    stepDirty = false;
    const step = readStep(layout.snapStep.value);
    if (step === null) say(STEP_RANGE);
    else snapStep = step;
    showBar();
  };
  layout.snapStep.addEventListener("input", () => {
    stepDirty = true;
  });
  layout.snapStep.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    if (event.key === "Enter") takeStep();
    else {
      stepDirty = false;
      showBar();
    }
    layout.plan.focus({ preventScroll: true });
  });
  layout.snapStep.addEventListener("blur", () => {
    if (stepDirty) takeStep();
  });
  // A preset picked is the step, and the list reads "Presets" again.
  layout.snapPresets.addEventListener("change", () => {
    snapStep = readStep(layout.snapPresets.value) ?? snapStep;
    layout.snapPresets.value = "";
    showBar();
  });
  // The list reads "Presets", so its own keys would pick by place from there. They step from the step in use instead,
  // preset by preset as [ and ] do: one, three for PageDown and PageUp, to the end for End and Home. With Alt held the
  // browser opens the list, as before.
  const listKeys = new Map([["ArrowDown", 1], ["ArrowRight", 1], ["PageDown", 3], ["End", SNAP_STEPS.length],
    ["ArrowUp", -1], ["ArrowLeft", -1], ["PageUp", -3], ["Home", -SNAP_STEPS.length]]);
  layout.snapPresets.addEventListener("keydown", (event) => {
    const presets = listKeys.get(event.key);
    if (presets === undefined || event.altKey) return;
    event.preventDefault();
    for (let moved = 0; moved < Math.abs(presets); moved += 1) snapStep = stepNear(snapStep, presets < 0);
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
    if (typing(event.target) || menu.open || !layout.openBox.root.hidden || !layout.copyBox.root.hidden) return;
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
    contentProblem = problem;
    if (table === null) tableProblem ??= problem;
    playPage.say(`${NO_PLAY}${problem}`);
    showBar();
    if (history !== null) return say(`${NO_CONTENT_KEPT}${problem}`);
    const opened = openFromText(newLevelText());
    if (opened.ok) replace(opened.history, `${NO_CONTENT}${problem}`);
  }

  function take(content: ArrayBuffer): void {
    built = new Uint8Array(content.slice(0));
    const files = readBundle(built);
    const read = files.ok ? tableOf(files.value) : null;
    table = read?.ok === true ? read.value : null;
    tableProblem = read === null || read.ok ? null : read.problem;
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
