// The plan view (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The plan view"; his decision of 5 November,
// EDITOR_V2.md:177): the level drawn straight down on a 2D canvas, screen x the world's x and screen y its z
// (plan-math.ts). Its layers, from the bottom: the regions in the game's ground greys (scene.ts, `groundGrey`); the
// sketch he chose (E4b, the page's: underlay.ts), see-through, so his drawing shows over the ground; the grid at the snap step, heavier each metre and each 10 m, a family of lines closer than 6 pixels left out; the bounds,
// dashed, the world outside them dimmed; the shapes in the game's greys by their tops (scene.ts, `greyOf`), the higher
// drawn over the lower, with an arrow up each ramp's slope; the spawns as arrows by their facing, the one Play starts at
// ringed (E3: the first by the game's order, document/play-copy.ts); the test pawn (E4, the page's: pawn.ts), a ring of
// his body's width; the selection with its eight handles; and what a drag would make, the pawn's carry among it. Only
// what lies in the window is drawn, at most once a frame. The middle button pans and the wheel
// zooms about the cursor; the browser's menu stays off the canvas, the middle button's autoscroll is prevented and a
// press takes the pointer, as on the game's own canvas (boot.ts). The right button opens his menu, "Play from here"
// (E3; the page's, page/menu.ts), at the canvas's contextmenu, never at the press, which only takes the focus; while
// a drag is held it does nothing. The left button does the tool's work: Box and Ramp draw; Spawn (E3b) shows a new
// spawn at the pointer from the press and places it where the button is let go, facing 0 (spawn-drag.ts); and Select
// takes, in this order, the selected spawn's turn handle at its arrow's tip, which aims it at the pointer, the selected
// shape's handles, the test pawn's ring, which it carries and selects nothing, a spawn's dot, which it selects and
// carries, and the highest shape under the cursor, which it selects and moves (E3b's order: the selection's own handles
// win, and what is drawn over wins over what it covers). A
// handle's sides follow the drag from where the handle was taken; a shape small on the screen has its handles just
// outside it, so a press inside it moves it (plan-math.ts, `handlePoint`). A press turns into a drag once the pointer
// has moved 3 pixels, so a click selects and never moves; a place alone is live from its press. With the snap off a
// drag snaps to the document's own millimetres, and an aim to the degree, Alt held doing the other (plan-math.ts,
// `stepFor`; spawn-drag.ts, `facingStepFor`); the grid follows the snap step either way. Beside the cursor a label
// gives the drag's numbers. It draws in the page's one loop (loop.ts): a change asks the page for a frame, and `frame`
// draws only when something changed. Escape, the window losing the focus or the page going hidden drops a drag and
// changes nothing; its release runs its one command. A resize of the window keeps the world point at the canvas's top
// left corner where it is; Home frames the level again. Text is set as text.
import type { Shape, Spawn, Toward } from "@shamble/client/map";
import { greyOf, groundGrey } from "@shamble/client/scene";
import type { Command } from "../document/commands.ts";
import type { LevelView } from "../document/level.ts";
import { firstSpawn } from "../document/play-copy.ts";
import { type Selection, shapeOf, spawnOf } from "../document/selection.ts";
import { type Drag, dragCommand, dragLabel, dragShape } from "./drag.ts";
import { type PawnDrag, type PawnView, pawnAt, pawnCarried, pawnFirst, pawnLabel, type Point3 } from "./pawn.ts";
import { arrowTip, frame, HANDLE_SIDE, HANDLES, handleAt, handlePoint, onArrowTip, panBy, pick, sideOf, spawnAt, stepFor, toScreen, toWorld, type ViewTransform, zoomAbout } from "./plan-math.ts";
import { facingStepFor, isSpawnDrag, type SpawnDrag, spawnCommand, spawnDragged, spawnLabel } from "./spawn-drag.ts";
import { type Underlay, underlayRect } from "./underlay.ts";

/** The tools the bar picks (here since E2b, so that no view file names a page file: engine-architect's EA-E2-2). */
export type ToolName = "select" | "box" | "ramp" | "spawn";

/** How a spawn is drawn: as it stands, selected (its dot in the selection's blue), or as a drag would make it. */
type SpawnLook = "plain" | "selected" | "preview";

/** What the plan view asks of the page. */
export interface PlanHost {
  /** Runs a command, and says whether the level took it; a refusal the page says itself. */
  run(command: Command): boolean;
  /** Selects that shape or spawn, or nothing. */
  select(selection: Selection | null): void;
  /** The tool picked now. */
  tool(): ToolName;
  /** The snap step now, in metres; the grid follows it whether the snap is on or off. */
  step(): number;
  /** Whether the snap is on now (the bar's Snap, G). */
  snaps(): boolean;
  /** Asks for a frame, in which the page calls `frame` (loop.ts). */
  wake(): void;
  /** His right-click at the world's (x, z), the page's (pageX, pageY): the page opens its menu there. */
  menu(x: number, z: number, pageX: number, pageY: number): void;
  /** The test pawn as the page shows it, or null while it is hidden (E4). */
  pawn(): PawnView | null;
  /** The pawn carried to `at`, at a carry's release: the page's own helper, never a command. */
  carryPawn(at: Point3): void;
  /** The sketch under the plan view, or null while there is none (E4b). */
  underlay(): Underlay | null;
}

/** How far the pointer moves, in CSS pixels, before a press turns into a drag. */
export const DEAD_ZONE = 3;
/** The most device pixels the canvas keeps per CSS pixel (as the 3D view's cap, plan-e2 section 2). */
const MOST_RATIO = 2;
/** The closest a family of grid lines is drawn, in CSS pixels. */
const CLOSEST_GRID = 6;
/** The wheel's zoom: a factor of e for every 1 / ZOOM_PER_PIXEL pixels it scrolls, at most MOST_WHEEL pixels an event. */
const ZOOM_PER_PIXEL = 0.0015;
const MOST_WHEEL = 150;

/** The plan view's colours: plain, the level's own greys the game's (defaults for his veto). */
const COLOURS = {
  background: "#2b2b2b",
  outside: "rgba(0, 0, 0, 0.38)",
  bounds: "#9aa0a8",
  gridStep: "rgba(255, 255, 255, 0.05)",
  gridMetre: "rgba(255, 255, 255, 0.1)",
  gridTen: "rgba(255, 255, 255, 0.2)",
  edge: "rgba(0, 0, 0, 0.5)",
  arrow: "rgba(0, 0, 0, 0.6)",
  spawn: "#f2f2f2",
  dark: "#16171a",
  accent: "#5fb3ff",
  preview: "rgba(95, 179, 255, 0.22)",
  pawn: "#ffb347",
  pawnFill: "rgba(255, 179, 71, 0.25)",
} as const;

/** Each side a ramp rises toward, as a direction on the screen (+z points down it). */
const TOWARD: Readonly<Record<Toward, readonly [number, number]>> = { "+x": [1, 0], "-x": [-1, 0], "+z": [0, 1], "-z": [0, -1] };

/** A press of the pointer on the canvas, until its release: a pan (no drag), or a drag of the tool's. */
interface Gesture {
  readonly pointer: number;
  /** Where the press was, and where the pointer is now, in the page's CSS pixels. */
  readonly fromX: number;
  readonly fromY: number;
  atX: number;
  atY: number;
  /** The drag as it stands, a shape's, a spawn's or the pawn's, or null for a pan. */
  drag: Drag | SpawnDrag | PawnDrag | null;
  /** Whether the pointer has left the dead zone: a drag that never did gives no command. */
  live: boolean;
  /** Whether Alt is held. */
  alt: boolean;
  /** For a resize, the world x and z from the press to its handle's sides, added to the pointer's: no jump to it. */
  readonly grab: readonly [number, number];
}

/** A grey of the game's, a number, as a colour the canvas reads. */
const css = (grey: number): string => `#${grey.toString(16).padStart(6, "0")}`;

/** Whether the level still holds, as it was, the entry a drag works on; a draw, a place and the pawn's carry work on none. */
const stillHeld = (drag: Drag | SpawnDrag | PawnDrag, level: LevelView): boolean =>
  drag.kind === "draw" || drag.kind === "place" || drag.kind === "pawn" ? true : "shape" in drag ? level.shapes.includes(drag.shape) : level.spawns.includes(drag.spawn);

/** The plan view on the page: made once, shown again after every change. */
export class PlanView {
  readonly #canvas: HTMLCanvasElement;
  readonly #label: HTMLElement;
  readonly #host: PlanHost;
  readonly #window: Window & typeof globalThis;
  readonly #context: CanvasRenderingContext2D;
  #level: LevelView | null = null;
  #selected: Selection | null = null;
  /** The shapes in the order they are drawn: by their tops, then their places in the list (plan-math.ts, `pick`). */
  #order: readonly Shape[] = [];
  #lowest = 0;
  #tallest = 0;
  #view: ViewTransform = { left: 0, top: 0, scale: 10 };
  /** The canvas's size in CSS pixels, as the page last laid it out. */
  #width = 0;
  #height = 0;
  /** Whether the level waits to be framed until the canvas has a size. */
  #framePending = true;
  #gesture: Gesture | null = null;
  /** Whether something it shows changed since it last drew. */
  #changed = true;

  constructor(canvas: HTMLCanvasElement, label: HTMLElement, host: PlanHost) {
    const view = canvas.ownerDocument.defaultView;
    const context = canvas.getContext("2d");
    if (view === null || context === null) throw new Error("The plan view needs a canvas on a page, with its 2D drawing.");
    this.#canvas = canvas;
    this.#label = label;
    this.#host = host;
    this.#window = view;
    this.#context = context;
    // A press focuses the canvas, so a field typed in gives up its number and Escape, Delete and T reach the page
    // (keys.ts, `typing`). Its keys are the page's own, so it stays out of the Tab order (tool.css: no ring).
    canvas.tabIndex = -1;
    new view.ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (box !== undefined) this.#resize(box.width, box.height);
    }).observe(canvas);
    canvas.addEventListener("pointerdown", (event) => this.#press(event));
    canvas.addEventListener("pointermove", (event) => this.#move(event));
    canvas.addEventListener("pointerup", (event) => this.#release(event));
    canvas.addEventListener("pointercancel", (event) => this.#lost(event.pointerId));
    canvas.addEventListener("lostpointercapture", (event) => this.#lost(event.pointerId));
    canvas.addEventListener("pointerleave", () => {
      if (this.#gesture === null) this.#cursor("");
    });
    canvas.addEventListener("wheel", (event) => this.#wheel(event), { passive: false });
    // The browser's menu stays off the canvas, and the middle button never autoscrolls nor pastes (boot.ts). His own
    // menu opens here, where Windows fires this event at the right button's release, and never while a drag is held.
    canvas.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (this.#gesture === null) this.#menu(event);
    });
    canvas.addEventListener("mousedown", (event) => {
      if (event.button === 1) event.preventDefault();
    });
    canvas.addEventListener("auxclick", (event) => event.preventDefault());
    view.addEventListener("keydown", (event) => this.#alt(event));
    view.addEventListener("keyup", (event) => this.#alt(event));
    view.addEventListener("blur", () => this.#drop());
    canvas.ownerDocument.addEventListener("visibilitychange", () => {
      if (canvas.ownerDocument.visibilityState === "hidden") this.#drop();
    });
  }

  /** Shows `level` as it stands, `selected` the selected shape or spawn. A drag of a shape or a spawn the level no longer holds as it was is dropped. */
  show(level: LevelView, selected: Selection | null): void {
    this.#level = level;
    this.#selected = selected;
    this.#order = level.shapes
      .map((shape, at) => ({ shape, at }))
      .sort((a, b) => a.shape.max[1] - b.shape.max[1] || a.at - b.at)
      .map(({ shape }) => shape);
    const tops = level.shapes.map((shape) => shape.max[1]);
    this.#lowest = Math.min(...tops);
    this.#tallest = Math.max(...tops);
    const drag = this.#gesture?.drag ?? null;
    if (drag !== null && !stillHeld(drag, level)) this.#drop();
    this.#schedule();
  }

  /** A new level in place of the old: a drag dropped, nothing selected, the level framed. */
  reset(level: LevelView): void {
    this.#drop();
    this.show(level, null);
    this.#framePending = true;
    this.frameLevel();
  }

  /** The whole of the level's bounds framed in the canvas (Home). */
  frameLevel(): void {
    if (this.#level === null || this.#width <= 0 || this.#height <= 0) return;
    this.#framePending = false;
    this.#view = frame(this.#level.bounds, this.#width, this.#height);
    this.#schedule();
  }

  /** The drag the mouse is making dropped, changing nothing (Escape). */
  cancel(): void {
    this.#drop();
  }

  /** Where the test pawn first stands: the plan view's centre, held inside the level's bounds; null with no level. */
  firstPawn(): Point3 | null {
    return this.#level === null ? null : pawnFirst(this.#level, this.#view, this.#width, this.#height);
  }

  /** Drawn again: the tool or the snap step changed. */
  redraw(): void {
    if (this.#gesture === null) this.#cursor(this.#host.tool() === "select" ? "" : "draw");
    this.#schedule();
  }

  #resize(width: number, height: number): void {
    this.#width = width;
    this.#height = height;
    if (this.#framePending) this.frameLevel();
    this.#schedule();
  }

  /** Draws the view if anything changed since it last drew, or in any case when `always`; says whether it drew. */
  frame(always = false): boolean {
    if (!this.#changed && !always) return false;
    this.#changed = false;
    this.#draw();
    return true;
  }

  #schedule(): void {
    this.#changed = true;
    this.#host.wake();
  }

  /** A pointer event's point on the canvas, in CSS pixels from its top left corner. */
  #local(event: MouseEvent): [number, number] {
    const box = this.#canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  }

  /** His right-click: the page asked for its menu at the world point under the pointer. */
  #menu(event: MouseEvent): void {
    if (this.#level === null) return;
    const [x, y] = this.#local(event);
    const [atX, atZ] = toWorld(this.#view, x, y);
    this.#host.menu(atX, atZ, event.clientX, event.clientY);
  }

  #cursor(word: string): void {
    if (this.#canvas.dataset["cursor"] !== word) this.#canvas.dataset["cursor"] = word;
  }

  #stepOf(gesture: Gesture): number {
    return stepFor(this.#host.snaps(), gesture.alt, this.#host.step());
  }

  /** The spawn a gesture's spawn drag makes as it stands, at its snap step and facing step, or null. */
  #spawnOf(gesture: Gesture, drag: SpawnDrag, level: LevelView): Spawn | null {
    return spawnDragged(drag, level, this.#stepOf(gesture), facingStepFor(this.#host.snaps(), gesture.alt));
  }

  #press(event: PointerEvent): void {
    if (this.#gesture !== null || (event.button !== 0 && event.button !== 1 && event.button !== 2)) return;
    if (event.button === 1) event.preventDefault();
    // A field still typed in gives up its number first (inspector.ts: on blur), so what follows reads the level after
    // it: the menu's line too, for the right button, which starts no gesture.
    this.#canvas.focus({ preventScroll: true });
    if (event.button === 2) return;
    const level = this.#level;
    if (level === null) return;
    const [x, y] = this.#local(event);
    const at = toWorld(this.#view, x, y);
    let drag: Drag | SpawnDrag | PawnDrag | null = null;
    if (event.button === 0) {
      const tool = this.#host.tool();
      const chosen = tool === "select" ? shapeOf(level, this.#selected) : undefined;
      const aimed = tool === "select" ? spawnOf(level, this.#selected) : undefined;
      const handle = chosen === undefined ? null : handleAt(chosen, this.#view, x, y);
      const pawn = tool === "select" ? this.#host.pawn() : null;
      const dot = tool === "select" ? spawnAt(level.spawns, firstSpawn(level), this.#view, x, y) : null;
      if (tool === "box" || tool === "ramp") drag = { kind: "draw", type: tool, from: at, to: at };
      else if (tool === "spawn") drag = { kind: "place", to: at };
      else if (aimed !== undefined && onArrowTip(aimed, this.#view, x, y)) drag = { kind: "aim", spawn: aimed, to: at };
      else if (chosen !== undefined && handle !== null) drag = { kind: "resize", shape: chosen, handle, to: sideOf(chosen, handle) };
      else if (pawn !== null && pawnAt(pawn, this.#view, x, y)) drag = { kind: "pawn", start: pawn.at, from: at, to: at };
      else if (dot !== null) {
        this.#host.select({ list: "spawns", id: dot.id });
        drag = { kind: "carry", spawn: dot, from: at, to: at };
      } else {
        const picked = pick(level.shapes, at[0], at[1]);
        this.#host.select(picked === null ? null : { list: "shapes", id: picked.id });
        if (picked === null) return;
        drag = { kind: "move", shape: picked, from: at, to: at };
      }
    }
    const grab: readonly [number, number] = drag?.kind === "resize" ? [drag.to[0] - at[0], drag.to[1] - at[1]] : [0, 0];
    // A pan and a place are live from the press, so a place's click places; every other drag waits for the dead zone.
    const live = drag === null || drag.kind === "place";
    this.#gesture = { pointer: event.pointerId, fromX: event.clientX, fromY: event.clientY, atX: event.clientX, atY: event.clientY, drag, live, alt: event.altKey, grab };
    try {
      this.#canvas.setPointerCapture(event.pointerId);
    } catch {
      // The pointer may be gone already; the drag still ends at its release or its cancel (boot.ts).
    }
    this.#cursor(drag === null ? "pan" : drag.kind === "draw" || drag.kind === "place" ? "draw" : drag.kind === "aim" ? "turn" : "handle" in drag ? drag.handle : "move");
    // The place's preview stands at the pointer from the press.
    if (drag?.kind === "place") this.#schedule();
  }

  #move(event: PointerEvent): void {
    const gesture = this.#gesture;
    if (gesture === null) return this.#hover(event);
    if (event.pointerId !== gesture.pointer) return;
    if (gesture.drag === null) {
      this.#view = panBy(this.#view, event.clientX - gesture.atX, event.clientY - gesture.atY);
      [gesture.atX, gesture.atY] = [event.clientX, event.clientY];
      return this.#schedule();
    }
    if (!gesture.live && Math.hypot(event.clientX - gesture.fromX, event.clientY - gesture.fromY) < DEAD_ZONE) return;
    gesture.drag = { ...gesture.drag, to: this.#dragTo(gesture, event) };
    [gesture.atX, gesture.atY, gesture.live, gesture.alt] = [event.clientX, event.clientY, true, event.altKey];
    this.#showLabel();
    this.#schedule();
  }

  /** Where a drag stands at the pointer: its world point, plus a resize's offset from the press to its handle's sides. */
  #dragTo(gesture: Gesture, event: PointerEvent): [number, number] {
    const [x, y] = this.#local(event);
    const [toX, toZ] = toWorld(this.#view, x, y);
    return [toX + gesture.grab[0], toZ + gesture.grab[1]];
  }

  #release(event: PointerEvent): void {
    const gesture = this.#gesture;
    if (gesture === null || event.pointerId !== gesture.pointer) return;
    this.#drop();
    const level = this.#level;
    if (gesture.drag === null || !gesture.live || level === null) return;
    const to = this.#dragTo(gesture, event);
    const step = stepFor(this.#host.snaps(), event.altKey, this.#host.step());
    if (gesture.drag.kind === "pawn") return this.#host.carryPawn(pawnCarried(level, { ...gesture.drag, to }, step));
    if (isSpawnDrag(gesture.drag)) {
      const dragged: SpawnDrag = { ...gesture.drag, to };
      const facingStep = facingStepFor(this.#host.snaps(), event.altKey);
      // As a drawn shape's, a placed spawn's id is read before the command runs, and it is selected after.
      const spawn = spawnDragged(dragged, level, step, facingStep);
      const command = spawnCommand(dragged, level, step, facingStep);
      if (spawn !== null && command !== null && this.#host.run(command) && dragged.kind === "place") this.#host.select({ list: "spawns", id: spawn.id });
      return;
    }
    const drag: Drag = { ...gesture.drag, to };
    // Its id is read before the command runs: the level holds the new shape after, and the next free id moves on.
    const made = dragShape(drag, level, step);
    const command = dragCommand(drag, level, step);
    if (made === null || command === null || !this.#host.run(command)) return;
    // A drawn shape is selected, so its numbers stand in the inspector to be typed.
    if (drag.kind === "draw") this.#host.select({ list: "shapes", id: made.id });
  }

  #lost(pointer: number): void {
    if (this.#gesture?.pointer === pointer) this.#drop();
  }

  /** The gesture ended, its drag making nothing: its label hidden, its pointer let go. */
  #drop(): void {
    const gesture = this.#gesture;
    if (gesture === null) return;
    this.#gesture = null;
    this.#label.hidden = true;
    try {
      if (this.#canvas.hasPointerCapture(gesture.pointer)) this.#canvas.releasePointerCapture(gesture.pointer);
    } catch {
      // Gone already.
    }
    this.#cursor(this.#host.tool() === "select" ? "" : "draw");
    this.#schedule();
  }

  /** The cursor over the canvas with no button held, by the press's order: the turn handle's, a handle's, the pawn's, a spawn's or a shape's to move, or the drawing tools'. */
  #hover(event: PointerEvent): void {
    const level = this.#level;
    if (level === null) return;
    if (this.#host.tool() !== "select") return this.#cursor("draw");
    const [x, y] = this.#local(event);
    const aimed = spawnOf(level, this.#selected);
    if (aimed !== undefined && onArrowTip(aimed, this.#view, x, y)) return this.#cursor("turn");
    const chosen = shapeOf(level, this.#selected);
    const handle = chosen === undefined ? null : handleAt(chosen, this.#view, x, y);
    if (handle !== null) return this.#cursor(handle);
    const [atX, atZ] = toWorld(this.#view, x, y);
    const pawn = this.#host.pawn();
    const over = (pawn !== null && pawnAt(pawn, this.#view, x, y)) || spawnAt(level.spawns, null, this.#view, x, y) !== null || pick(level.shapes, atX, atZ) !== null;
    this.#cursor(over ? "move" : "");
  }

  #wheel(event: WheelEvent): void {
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.#height : 1);
    const [x, y] = this.#local(event);
    this.#view = zoomAbout(this.#view, x, y, Math.exp(-Math.max(-MOST_WHEEL, Math.min(MOST_WHEEL, pixels)) * ZOOM_PER_PIXEL));
    // The world point under the cursor stays, so a drag's corner does too.
    this.#schedule();
  }

  /** Alt pressed or let go during a drag: the snap follows it. Alt held over the plan view is the snap's, never the browser menu's. */
  #alt(event: KeyboardEvent): void {
    if (event.key !== "Alt") return;
    if (this.#gesture !== null || this.#canvas.ownerDocument.activeElement === this.#canvas) event.preventDefault();
    const gesture = this.#gesture;
    if (gesture === null || gesture.drag === null || !gesture.live) return;
    gesture.alt = event.type === "keydown";
    this.#showLabel();
    this.#schedule();
  }

  /** The label's text for a drag as it stands: the numbers of what it would make, or where the pawn would stand; null when it makes nothing or for a place. */
  #labelOf(gesture: Gesture, drag: Drag | SpawnDrag | PawnDrag, level: LevelView): string | null {
    if (drag.kind === "pawn") return this.#host.pawn() === null ? null : pawnLabel(pawnCarried(level, drag, this.#stepOf(gesture)));
    if (isSpawnDrag(drag)) {
      const spawn = this.#spawnOf(gesture, drag, level);
      return spawn === null ? null : spawnLabel(drag, spawn);
    }
    const made = dragShape(drag, level, this.#stepOf(gesture));
    return made === null ? null : dragLabel(drag, made);
  }

  /** The label beside the cursor, with the numbers of what the drag would make; hidden when it makes nothing. */
  #showLabel(): void {
    const [gesture, level, label] = [this.#gesture, this.#level, this.#label];
    const drag = gesture?.drag ?? null;
    const text = gesture === null || drag === null || level === null ? null : this.#labelOf(gesture, drag, level);
    if (gesture === null || text === null) {
      label.hidden = true;
      return;
    }
    label.textContent = text;
    label.hidden = false;
    const left = Math.min(gesture.atX + 16, this.#window.innerWidth - label.offsetWidth - 4);
    const top = Math.min(gesture.atY + 16, this.#window.innerHeight - label.offsetHeight - 4);
    // Set through the CSS object model, as the camera panel's tip (panel.ts): the page's policy refuses inline style text.
    label.style.left = `${Math.max(4, left)}px`;
    label.style.top = `${Math.max(4, top)}px`;
  }

  #draw(): void {
    const level = this.#level;
    const [width, height] = [this.#width, this.#height];
    if (level === null || width <= 0 || height <= 0) return;
    const ratio = Math.min(MOST_RATIO, this.#window.devicePixelRatio || 1);
    const [wide, high] = [Math.max(1, Math.round(width * ratio)), Math.max(1, Math.round(height * ratio))];
    if (this.#canvas.width !== wide) this.#canvas.width = wide;
    if (this.#canvas.height !== high) this.#canvas.height = high;
    const c = this.#context;
    // Each draw paints every pixel of the bitmap and sets the lines' ends and corners itself, so its picture hangs on
    // nothing drawn before it: sizing a canvas resets those settings, and at a fractional CSS size the fills below
    // cover the bitmap's last row only in part.
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = COLOURS.background;
    c.fillRect(0, 0, wide, high);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.lineCap = "round";
    c.lineJoin = "round";
    const view = this.#view;
    const [seenX, seenZ] = [view.left + width / view.scale, view.top + height / view.scale];
    const inWindow = (minX: number, minZ: number, maxX: number, maxZ: number): boolean => minX <= seenX && maxX >= view.left && minZ <= seenZ && maxZ >= view.top;
    const rect = (minX: number, minZ: number, maxX: number, maxZ: number): [number, number, number, number] => {
      const [x0, y0] = toScreen(view, minX, minZ);
      const [x1, y1] = toScreen(view, maxX, maxZ);
      return [x0, y0, x1 - x0, y1 - y0];
    };

    for (const region of level.regions) {
      if (!inWindow(region.min[0], region.min[1], region.max[0], region.max[1])) continue;
      c.fillStyle = css(groundGrey(region.kind));
      c.fillRect(...rect(region.min[0], region.min[1], region.max[0], region.max[1]));
    }
    // Over the regions, which cover a level's ground, so the sketch shows; under the grid and all the level draws.
    const sketch = this.#host.underlay();
    if (sketch !== null) {
      const [x, y, wide, high] = underlayRect(view, sketch);
      if (x <= width && y <= height && x + wide >= 0 && y + high >= 0) {
        c.globalAlpha = sketch.opacity;
        // Shrunk many times over at Home: the default smoothing skips a sketch's thin lines, this one keeps them (AD-E4B-1).
        c.imageSmoothingQuality = "medium";
        c.drawImage(sketch.image, x, y, wide, high);
        c.globalAlpha = 1;
      }
    }
    this.#grid(width, height, ratio);
    const bounds = rect(level.bounds.min[0], level.bounds.min[2], level.bounds.max[0], level.bounds.max[2]);
    c.beginPath();
    c.rect(0, 0, width, height);
    c.rect(...bounds);
    c.fillStyle = COLOURS.outside;
    c.fill("evenodd");
    c.setLineDash([6, 4]);
    c.strokeStyle = COLOURS.bounds;
    c.lineWidth = 1;
    c.strokeRect(...bounds);
    c.setLineDash([]);

    for (const shape of this.#order) {
      if (!inWindow(shape.min[0], shape.min[2], shape.max[0], shape.max[2])) continue;
      const box = rect(shape.min[0], shape.min[2], shape.max[0], shape.max[2]);
      c.fillStyle = css(greyOf(shape.max[1], this.#lowest, this.#tallest));
      c.fillRect(...box);
      c.strokeStyle = COLOURS.edge;
      c.lineWidth = 1 / ratio;
      c.strokeRect(...box);
      if (shape.type === "ramp") this.#rampArrow(shape.rises_toward, box, COLOURS.arrow);
    }

    // The spawn Play starts at drawn over the rest and over its ring (a default for his veto), and the selected spawn last
    // of all, as the selected shape's outline is (AD-E3B-1): only the selection lies over the ring or Play's spawn.
    const first = firstSpawn(level);
    const aimed = spawnOf(level, this.#selected);
    for (const spawn of level.spawns) if (spawn !== first && spawn !== aimed) this.#spawn(spawn, width, height, "plain");
    if (first !== null) {
      const [x, y] = toScreen(view, first.at[0], first.at[2]);
      c.beginPath();
      c.arc(x, y, 10, 0, 2 * Math.PI);
      c.strokeStyle = COLOURS.dark;
      c.lineWidth = 4;
      c.stroke();
      c.strokeStyle = COLOURS.accent;
      c.lineWidth = 2;
      c.stroke();
      if (first !== aimed) this.#spawn(first, width, height, "plain");
    }
    if (aimed !== undefined) this.#spawn(aimed, width, height, "selected");
    // The test pawn over every spawn and under the selection's outline and handles, as a press takes them (ADV-E4-2);
    // while it is carried, where the carry puts it, over everything.
    const gesture = this.#gesture;
    const drag = gesture !== null && gesture.live ? gesture.drag : null;
    const pawn = this.#host.pawn();
    if (pawn !== null && drag?.kind !== "pawn") this.#pawn(pawn);

    const chosen = shapeOf(level, this.#selected);
    if (chosen !== undefined) {
      c.strokeStyle = COLOURS.accent;
      c.lineWidth = 2;
      c.strokeRect(...rect(chosen.min[0], chosen.min[2], chosen.max[0], chosen.max[2]));
      if (this.#host.tool() === "select") for (const [, across, down] of HANDLES) this.#handle(...handlePoint(chosen, view, across, down));
    }
    // The selected spawn's turn handle, at its arrow's tip, in Select alone.
    if (aimed !== undefined && this.#host.tool() === "select") this.#handle(...arrowTip(aimed, view));

    // What the drag would make, drawn last: the pawn where it would stand, a spawn as it would stand, or a shape's footprint.
    if (gesture === null || drag === null) return;
    if (drag.kind === "pawn") {
      if (pawn !== null) this.#pawn({ ...pawn, at: pawnCarried(level, drag, this.#stepOf(gesture)) });
      return;
    }
    if (isSpawnDrag(drag)) {
      const spawn = this.#spawnOf(gesture, drag, level);
      if (spawn !== null) this.#spawn(spawn, width, height, "preview");
      return;
    }
    const made = dragShape(drag, level, this.#stepOf(gesture));
    if (made !== null) {
      const box = rect(made.min[0], made.min[2], made.max[0], made.max[2]);
      c.fillStyle = COLOURS.preview;
      c.fillRect(...box);
      c.setLineDash([4, 3]);
      c.strokeStyle = COLOURS.accent;
      c.lineWidth = 1.5;
      c.strokeRect(...box);
      c.setLineDash([]);
      if (made.type === "ramp") this.#rampArrow(made.rises_toward, box, COLOURS.accent);
    }
  }

  /** The grid at the snap step, each metre and each 10 m: each line drawn once, by the widest family it lies on. */
  #grid(width: number, height: number, ratio: number): void {
    const [c, view, step] = [this.#context, this.#view, this.#host.step()];
    const families = [step, ...(step < 1 ? [1] : []), ...(step < 10 ? [10] : [])];
    // On whole device pixels, so a line of one device pixel stays sharp.
    const sharp = (value: number): number => (Math.floor(value * ratio) + 0.5) / ratio;
    c.lineWidth = 1 / ratio;
    families.forEach((spacing, at) => {
      if (spacing * view.scale < CLOSEST_GRID) return;
      const wider = families.slice(at + 1);
      const onWider = (value: number): boolean => wider.some((family) => Math.abs(value / family - Math.round(value / family)) < 1e-6);
      c.beginPath();
      for (let line = Math.ceil(view.left / spacing); line * spacing <= view.left + width / view.scale; line += 1) {
        if (onWider(line * spacing)) continue;
        const x = sharp((line * spacing - view.left) * view.scale);
        c.moveTo(x, 0);
        c.lineTo(x, height);
      }
      for (let line = Math.ceil(view.top / spacing); line * spacing <= view.top + height / view.scale; line += 1) {
        if (onWider(line * spacing)) continue;
        const y = sharp((line * spacing - view.top) * view.scale);
        c.moveTo(0, y);
        c.lineTo(width, y);
      }
      c.strokeStyle = spacing >= 10 ? COLOURS.gridTen : spacing >= 1 ? COLOURS.gridMetre : COLOURS.gridStep;
      c.stroke();
    });
  }

  /** An arrow up a ramp's slope, through the middle of its footprint `box` (x, y, width, height on the canvas); none on a footprint too small to hold one. */
  #rampArrow(toward: Toward, box: readonly [number, number, number, number], colour: string): void {
    const [x, y, wide, high] = box;
    const [dx, dy] = TOWARD[toward];
    const half = 0.3 * (dx === 0 ? high : wide);
    if (half < 5) return;
    const [middleX, middleY] = [x + wide / 2, y + high / 2];
    this.#arrow(middleX - dx * half, middleY - dy * half, middleX + dx * half, middleY + dy * half, colour, 1.5);
  }

  /** A handle's square, centred on the canvas point x, y. */
  #handle(x: number, y: number): void {
    const c = this.#context;
    c.lineWidth = 1;
    c.fillStyle = COLOURS.accent;
    c.fillRect(x - HANDLE_SIDE / 2, y - HANDLE_SIDE / 2, HANDLE_SIDE, HANDLE_SIDE);
    c.strokeStyle = COLOURS.dark;
    c.strokeRect(x - HANDLE_SIDE / 2, y - HANDLE_SIDE / 2, HANDLE_SIDE, HANDLE_SIDE);
  }

  /** The test pawn: a ring of his body's width over a light fill, and a dot at his point that shows at any zoom. */
  #pawn(pawn: PawnView): void {
    const c = this.#context;
    const [x, y] = toScreen(this.#view, pawn.at[0], pawn.at[2]);
    c.beginPath();
    c.arc(x, y, pawn.radius * this.#view.scale, 0, 2 * Math.PI);
    c.fillStyle = COLOURS.pawnFill;
    c.fill();
    c.strokeStyle = COLOURS.pawn;
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.arc(x, y, 3.5, 0, 2 * Math.PI);
    c.fillStyle = COLOURS.pawn;
    c.fill();
    c.strokeStyle = COLOURS.dark;
    c.lineWidth = 1;
    c.stroke();
  }

  /** A spawn, a dot with an arrow along its facing, by its look; none where it lies off the canvas by more than its arrow. */
  #spawn(spawn: Spawn, width: number, height: number, look: SpawnLook): void {
    const c = this.#context;
    const [x, y] = toScreen(this.#view, spawn.at[0], spawn.at[2]);
    if (x < -24 || y < -24 || x > width + 24 || y > height + 24) return;
    // Facing 0 looks along +z, turning toward +x (map.rs, FACING): down the screen, then to its right.
    const [toX, toY] = arrowTip(spawn, this.#view);
    this.#arrow(x, y, toX, toY, COLOURS.dark, 4);
    this.#arrow(x, y, toX, toY, look === "preview" ? COLOURS.accent : COLOURS.spawn, 2);
    c.beginPath();
    c.arc(x, y, 5, 0, 2 * Math.PI);
    c.fillStyle = look === "plain" ? COLOURS.spawn : look === "selected" ? COLOURS.accent : COLOURS.preview;
    c.fill();
    c.strokeStyle = look === "preview" ? COLOURS.accent : COLOURS.dark;
    c.lineWidth = 1.5;
    c.stroke();
  }

  /** An arrow on the canvas from a tail to a head. */
  #arrow(fromX: number, fromY: number, toX: number, toY: number, colour: string, width: number): void {
    const c = this.#context;
    const length = Math.hypot(toX - fromX, toY - fromY);
    if (length === 0) return;
    const [ux, uy] = [(toX - fromX) / length, (toY - fromY) / length];
    const head = Math.min(8, 0.45 * length);
    c.beginPath();
    c.moveTo(fromX, fromY);
    c.lineTo(toX, toY);
    c.moveTo(toX - head * (ux - 0.6 * uy), toY - head * (uy + 0.6 * ux));
    c.lineTo(toX, toY);
    c.lineTo(toX - head * (ux + 0.6 * uy), toY - head * (uy - 0.6 * ux));
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke();
  }
}
