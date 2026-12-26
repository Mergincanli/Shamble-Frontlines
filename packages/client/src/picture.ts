// The interface file between the two tracks (build plan, Part 15.2): the app shell on one side, the picture on the
// other. The app gives the picture the newest blocks and the time each frame; the picture draws and reports what it
// runs on. Only src/render/ implements it; three is imported only in src/render/ and src/look-page/ (the look test
// page, in development builds alone); the app, the overlay and the harness reach the picture through this file alone.
// engine-architect reviews every change to it.

import type { Camera, MapDocument } from "@shamble/types";

/**
 * What the picture draws the match on, read by the page from the content the game's loader took (app/content.ts):
 * the map, the camera table the follow camera stands and frames by, and the soldier's height from the match's
 * movement table, so the figure drawn is as tall as the body the simulation moves; and from the same table a dummy's
 * full health, in points: a health bar stands over another soldier who has less.
 */
export interface PictureContent {
  readonly map: MapDocument;
  readonly camera: Camera;
  readonly bodyHeightM: number;
  readonly dummyHealth: number;
}

/**
 * One drawn object, as the development inventory reads it back from what is drawn: its own geometry buffer, its name
 * and its material's colour, never the map it was built from. Lane 1's test hook for "the scene equals the map":
 * whoever owns src/render/ keeps it answering while that test stands. `grey` is the greybox's and is retired with it,
 * by the change-set that replaces the look, which then changes this record and its test in the same pull request.
 */
export interface SceneObject {
  /** The map's id of the shape or the patch of ground; `ground` for the floor under them. */
  readonly id: string;
  readonly kind: "ground" | "box" | "ramp" | "region";
  /** The distinct corner points as drawn, x, y, z, in metres, sorted by x, then y, then z. */
  readonly points: readonly (readonly [number, number, number])[];
  /** The material's colour as authored, 0xRRGGBB. */
  readonly grey: number;
}

/** The two names a backend can have (ADR 0003 part 4). */
export type BackendName = "WebGPU" | "WebGL 2 fallback";

/** What the picture runs on, for the readout, the report and every screenshot. */
export interface PictureInfo {
  readonly backend: BackendName;
  /** The graphics adapter as the browser names it; empty when the browser gives nothing. */
  readonly adapter: string;
  /** Whether the backend can time the GPU (`timestamp-query`). */
  readonly timestampQuery: boolean;
}

/**
 * What the app hands over each frame. The shots come not here but as plain lines the app makes (`plainLines`,
 * shot/effects.ts). The Worker stamps each block
 * with the time its tick was due; the app picks the two blocks the frame lies between and how far between them
 * (`app/blend.ts`); the picture only blends. The two blocks come as the views the app made when they arrived, so
 * the picture reads their rows with no view of its own. They are valid during this `draw` call only: afterwards
 * the app may send a block back to the Worker, and a view kept on it then reads an empty buffer. Keep neither a
 * view nor its buffer past the call.
 */
export interface PictureFrame {
  /** The older block of the pair to draw between, and the newer one; the same block when one is drawn whole. `null` until a block has arrived. */
  readonly older: DataView | null;
  readonly newer: DataView | null;
  /** How far from `older` to `newer` this frame lies: 0 is the older block, 1 the newer. */
  readonly blend: number;
  /** The frame's time, `performance.now()`. */
  readonly timeMs: number;
  /**
   * The cursor's place on the canvas, in CSS pixels from its top left corner; the canvas's middle until the pointer
   * has moved. The follow camera looks further toward it once it leaves the middle of the screen.
   */
  readonly cursorX: number;
  readonly cursorY: number;
  /**
   * How far the cursor moved sideways since the last frame while the middle mouse button was held, in CSS pixels (to
   * the right is positive; 0 when it was not held): the follow camera turns about the soldier by it, eased.
   */
  readonly turnPixels: number;
  /**
   * Whether the page's own player holds the aim this frame: the page's own action, read at once and not the server's
   * echo (his SPRINT-DELAY-4 (a)). The follow camera's sights ease in while it holds.
   */
  readonly aiming: boolean;
  /**
   * The turn the page's own soldier is drawn at, in radians, in place of the server's: the page turns its own figure
   * from its own aim every frame (cast/line.ts), and only while he is on his feet. No number (NaN) draws him as the
   * server has him, as every other soldier always is.
   */
  readonly ownTurn: number;
  /**
   * How much wider than its lens this frame is drawn, as a share of the lens' angle (his gun's view kick, shot/kick.ts);
   * 0 is the lens. The view widens about the cursor, which keeps its spot, and `cursorRay` reads the lens without it.
   */
  readonly widen: number;
  /** How far back his drawn gun stands, in metres at the figure's drawn height (one number; shot/kick.ts). */
  readonly jolt: Float32Array;
}

/**
 * The most segments `Picture.plainLines` draws in one frame: one buffer, the sights' aim line first (at most seven
 * segments, cast/line.ts), then the shots' tracers and flashes (shot/effects.ts), which drop their oldest effect
 * rather than pass it.
 */
export const PLAIN_LINES_MOST = 32;
/**
 * A segment's colour, by number: the plain line's; the red of a shot that stops short; the plain line's darker grey
 * while his gun comes up after a sprint or a swap; a shot's tracer; its flash at the gun; the cross where a shot hit a
 * soldier (the dummy and the hit). What each looks like is the picture's.
 */
export const PLAIN_LINE_PLAIN = 0;
export const PLAIN_LINE_RED = 1;
export const PLAIN_LINE_DARK = 2;
export const PLAIN_LINE_TRACER = 3;
export const PLAIN_LINE_FLASH = 4;
export const PLAIN_LINE_HIT = 5;

/** The renderer's own counts for the last frame it drew. */
export interface RenderCounters {
  readonly drawCalls: number;
  readonly triangles: number;
  readonly lines: number;
  readonly geometries: number;
  readonly textures: number;
  /** Compiled shader stages (three counts a pipeline's vertex and fragment stage as two); the counts gate names it. */
  readonly programs: number;
}

/** What the app gives the picture at its start. */
export interface PictureOptions {
  readonly forceWebGL: boolean;
  /**
   * Where a development build puts its live camera panel (camera/panel.ts), or `null` for none; a production build
   * ignores it. The app shows and hides the element; the picture fills it when a match's content is set.
   */
  readonly panelHost: HTMLElement | null;
}

export interface Picture {
  /**
   * Sets the renderer up on the canvas; resolves once it can draw (`await renderer.init()`). From then on the
   * picture reports its renderer's errors (a lost device among them) as error events on the window.
   */
  start(canvas: HTMLCanvasElement, options: PictureOptions): Promise<PictureInfo>;
  /**
   * Runs `frame` once per display frame, on the renderer's own loop, with the frame's time (`performance.now()`).
   * The app does its per-frame work there (the input post rides this clock) and calls `draw`. It runs exactly once
   * per display frame from `start` to `stop` and is never withheld, during a warm-up or a quality change either.
   * The renderer resets its counters at the start of each of these frames, so `counters()` read between two frames
   * gives the last drawn frame's numbers.
   */
  loop(frame: (timeMs: number) => void): void;
  /**
   * Draws the match's map in place of what was drawn before, which is freed; called once per match, after the
   * Worker's `ready`. The picture keeps no reference to the content it is given.
   */
  setContent(content: PictureContent): void;
  /** The drawn scene, read back from what is drawn (`SceneObject`); in a production build always `null`. */
  inventory(): readonly SceneObject[] | null;
  draw(frame: PictureFrame): void;
  /**
   * The ray from the camera as last drawn through a point of the canvas (CSS pixels from its top left corner): where
   * it starts, then its direction of length 1, six numbers into `out`. `false`, with nothing written, until a frame
   * of the match has been drawn. Allocates nothing.
   */
  cursorRay(x: number, y: number, out: Float32Array): boolean;
  /**
   * The drawn camera's turn about the soldier, in radians: the camera table's own turn plus the turn the mouse made,
   * as the last frame eased it. With it the app turns W, A, S and D into a move on the ground, so W is always away
   * from the camera. 0 until the match's content is set.
   */
  cameraYaw(): number;
  /**
   * Plain lines over the scene: `count` segments, each two points of x, y, z in metres and one colour (one of the
   * `PLAIN_LINE_` numbers), read from `points` and `colours` during this call and drawn until the next one. They are
   * drawn over everything else: a wall between the camera and a segment does not hide it, the shots' tracers and
   * flashes included. At most `PLAIN_LINES_MOST` segments; 0 draws none.
   */
  plainLines(points: Float32Array, count: number, colours: Uint8Array): void;
  /**
   * The turn the page's own soldier's figure stands at as the last frame drew it, in radians, read back from the
   * figure and not from `PictureFrame.ownTurn`; `null` while he has no figure. In a production build always `null`.
   */
  drawnOwnTurn(): number | null;
  /**
   * How many plain-line segments are drawn, read back from the drawn object and not from what `plainLines` was
   * given: 0 while it draws none. In a production build always `null`.
   */
  drawnSegments(): number | null;
  /**
   * The angle from top to bottom the last frame was drawn at, in degrees, read back from the projection it was drawn
   * with: the lens, and wider while his gun's kick widens it. In a production build always `null`.
   */
  drawnLensDeg(): number | null;
  counters(): RenderCounters;
  /** The canvas's size in CSS pixels and the display's own pixel ratio; how far it follows that ratio is the picture's call. */
  resize(width: number, height: number, devicePixelRatio: number): void;
  /** Stops drawing and frees the GPU's resources. */
  stop(): void;
}

/**
 * How the app gets its picture: `src/render/index.ts` exports one `createPicture` of this type, and that is the
 * only thing outside `render/` may import from it. Everything else in that folder is its owner's to rearrange.
 */
export type CreatePicture = () => Picture;
