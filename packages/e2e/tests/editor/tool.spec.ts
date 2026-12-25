// The level tool's plan view in a built development page (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The plan
// view"), served as page.spec.ts serves it. On a new level, Box and a mouse drag draw a box between snapped corners,
// the label beside the cursor giving its size while the mouse works; the new box stands selected in the inspector with
// its numbers, and the canvas fills it with the game's grey. Select drags it to a new place, its corner snapped and its
// size kept, and its old place is empty; a typed width is one more step; undo and redo take each back and give it
// again; and Escape drops a drag, so its release makes nothing: the next undo takes back the width, and two more take
// back the move and the box itself. Then the rest of the plan view's mouse and keys: a handle under the cursor names
// itself and its drag moves its own side; a click selects what it lands on, or the bounds on empty ground, and moves
// nothing; Ramp's drag rises toward its longer side, T turns the ramp and undo turns it back; the wheel zooms about the
// cursor, at most 150 pixels an event; the middle button pans; and Home frames the level again, each proven by where
// the next drawn box or click lands. A shape small on the screen, selected, moves by a drag from its middle, and its
// handle just outside it moves its side by the drag alone (art-director's AD-E2-2 on E2). And the tail of his E2
// Brave line: a box placed, dragged and its width typed, and a turned ramp, copied and opened in a fresh page, come
// back with their numbers, the whole text byte for byte. The world points are found as the plan view finds them
// (plan-math.ts), the view framed by Home. And E2b's leak check (the advisor agent's condition 2 on plan-e2, with its
// C1-AMEND (b)): on the leak level, 200 seeded actions through the page's own handlers and the undo of every command
// they made, a real frame after each; then the 2,048 level, where a T on its one +x ramp grows the full +z batch by
// exactly its new slots and nothing else; then the leak level again. Twice: three's memory counts come back to the
// baseline after the first round (its programs aside) and stay the same after the second. And the 3D view's clicks: a
// shape clicked there is selected in both views and the inspector, and a box moved 65 m is met at its new place, not
// its old; and the measure routes, each printing the corner's p50, p95 and draw calls, at most 20 draw calls. And E3's
// menu, his right-click in the plan view, with no play tab started (play.spec.ts plays): a number typed and not yet
// taken is in its line, the right press taking the plan view's focus first; the focus on its item while it is open and
// back on the plan view after; the tool's keys off while it is open; Escape closes it and never reaches the tool's own
// keys; outside the bounds its item is off with the reason; a press outside it only closes it, drawing and selecting
// nothing; and a right press dragged across a shape moves nothing. And a quiet page runs no frame (PA-E2B-1): every
// animation-frame callback counted, none in a second once settled, before and after a click that draws both views. And
// the plan view's pixels hang only on what it shows: the same over three draws and after the canvas is sized afresh.
// And the snap (his two notes of 7 December; plan-snap): the page's keys work right after a click on Snap; Snap off
// draws to the millimetre, on again by G to 0.5 m, and Alt held at the release does the other of the two; a step typed
// and taken by Enter, or by a press on the plan view, is the step the next box lands on; each draw first shown to tell
// its step from every step a wrong build could use, the label beside the cursor before the release as the inspector
// after it; a text that is no step, or Escape, puts back the step in use; a G typed in the step box is the box's; a
// preset sets the step, and the list's keys step from the step in use; [ and ] go from a typed step to the nearest
// preset; with Snap off the grid follows the step; no snap change makes an undo entry. And E4's metrics gym: Gym over
// the scene unchanged asks nothing and opens it, the line naming its four heights from the build's own table; a piece
// clicked shows its top in the inspector; the players' own WebAssembly takes it; after an edit Gym asks first, and a
// no keeps the level as it is. And E4's test pawn: P shows it at the plan view's centre in both views, his sizes in the
// line; carried onto the yard's step it stands on its top, the label saying where before the release; undo takes back
// an edit and leaves the pawn; a new level holds it into its bounds; pawn drags alone leave a level saved, so Gym asks
// nothing, and the gym stands it on its ledge; the bar's Pawn hides it, from both views and from a press, and P shows
// it again where it was; it stands again after a typed height, an undo, a redo and a removal under it; carried over a
// spawn's dot it moves alone, and a selected spawn's turn handle wins over it (TE-E4-1 to -3). The leak check carries it
// clear of every cell first, so every state of its rounds stands it again; and a press where a spawn's turn handle
// would be, that spawn not selected, turns nothing (E3b's Low). And E4b's sketch underlay: a PNG chosen through the
// browser's own file chooser lies under the grid and the shapes on the scene's grass, fitted into the bounds by its sides
// and half see-through, the ground beside it unchanged, under the page's policy, its img-src rule whole, with no error; a
// strip and a JPEG an EXIF block turns, both shrunk to be drawn, come in by their decoded sides; text named a PNG and a
// PNG of 20,000 by 1 pixels are refused in their sentences (that neither is decoded, sketch.test.ts proves); the file
// input is emptied after each choice; a typed width, Fit and the slider lay it anew; it is kept across New, Gym and Open,
// none of which asks; Remove drops it; the level's text and its undo untouched, and no error. Its rows by the keyboard:
// Escape puts back, a blur takes, x and z move it, refused numbers are put back. And at Home every thin line of a large
// plan export shows, which the canvas's default smoothing skipped (AD-E4B-1). And E5's shooting range: Range over the scene
// unchanged asks nothing and opens it, its line naming its parts; its highest shelf clicked shows its numbers; the
// players' own WebAssembly takes it; after an edit Range asks first, and a no keeps the level as it is.
import { readFileSync } from "node:fs";
import path from "node:path";
import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { readBundle } from "@shamble/client/map";
import { gymWords } from "../../../editor/src/document/gym.ts";
import { NOT_HERE } from "../../../editor/src/document/play-copy.ts";
import { RANGE_BOUNDS, RANGE_WORDS } from "../../../editor/src/document/range.ts";
import { LAST_SPAWN } from "../../../editor/src/document/rules.ts";
import { tableOf } from "../../../editor/src/document/table.ts";
import { TAKEN } from "../../../editor/src/page/check.ts";
import { COPIED, NEW_OPEN, NOT_SAVED, OPENED, SCENE_OPEN } from "../../../editor/src/page/files.ts";
import { SKETCH_WIDTH } from "../../../editor/src/page/helpers.ts";
import { NOT_A_NUMBER } from "../../../editor/src/page/inspector.ts";
import { SKETCH_NOT_IMAGE, SKETCH_REMOVED, SKETCH_TOO_LARGE, sketchIn } from "../../../editor/src/page/sketch.ts";
import { STEP_RANGE } from "../../../editor/src/page/snap.ts";
import { MEASURE, measureLevel, measureText } from "../../../editor/src/view/measure.ts";
import { pawnLabel, pawnWords } from "../../../editor/src/view/pawn.ts";
import { exact, frame, OUTSIDE, panBy, shown, smallOnScreen, snap, toScreen, toWorld, type ViewTransform, zoomAbout } from "../../../editor/src/view/plan-math.ts";
import { LEAST_TIMES } from "../../../editor/src/view/readout.ts";
import { facingOf, snapFacing } from "../../../editor/src/view/spawn-drag.ts";
import { needsBuild } from "../skeleton/report.ts";

/** The inspector's fields, in their order. */
const FIELDS = ["x", "z", "width", "length", "height", "bottom"] as const;
/** A new level's bounds (files.ts, `newLevelText`). */
const NEW_BOUNDS = { min: [-30, 0, -30], max: [30, 20, 30] };
/** The grey of a shape whose top is the level's tallest, the only shape's among them: the lightest (scene.ts, `greyOf`, BLOCK_HIGH). */
const ONLY_SHAPE = [0xd8, 0xd8, 0xd8, 255];
/** The grey of a shape whose top is the level's lowest, below the tallest: the darkest (scene.ts, `greyOf`, BLOCK_LOW). */
const LOWEST_SHAPE = [0x70, 0x70, 0x70, 255];
/** The plan view's ground inside the bounds, between the grid's lines (view/plan.ts, COLOURS.background). */
const GROUND = [0x2b, 0x2b, 0x2b, 255];
/** A spawn's white in the plan view (view/plan.ts, COLOURS.spawn). */
const SPAWN = [0xf2, 0xf2, 0xf2, 255];
/** The ring's blue round the spawn Play starts at (view/plan.ts, COLOURS.accent). */
const ACCENT = [0x5f, 0xb3, 0xff, 255];
/** The test pawn's amber, its dot at its point (view/plan.ts, COLOURS.pawn). */
const PAWN = [0xff, 0xb3, 0x47, 255];
/** The test scene's bounds (content/maps/test-scene.json), as the plan view frames them. */
const SCENE_BOUNDS = { min: [-32, 0, -24], max: [80, 20, 24] };

const field = (page: Page, name: (typeof FIELDS)[number]) => page.locator(`.inspector input[name="${name}"]`);
const numbers = (page: Page): Promise<string[]> => Promise.all(FIELDS.map((name) => field(page, name).inputValue()));

/** Where the plan canvas lies on the page, in CSS pixels. */
interface Canvas {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A view of the plan canvas: a world point of the level on the page, and on the canvas. */
interface Placed {
  readonly canvas: Canvas;
  readonly view: ViewTransform;
  readonly onPage: (x: number, z: number) => [number, number];
  readonly onCanvas: (x: number, z: number) => [number, number];
}

function placed(canvas: Canvas, view: ViewTransform): Placed {
  return {
    canvas,
    view,
    onPage: (x, z) => {
      const [sx, sy] = toScreen(view, x, z);
      return [canvas.x + sx, canvas.y + sy];
    },
    onCanvas: (x, z) => toScreen(view, x, z),
  };
}

/** The plan view framed by Home, as the plan view frames the level's bounds: by default a new level's. */
async function framed(page: Page, bounds: { readonly min: readonly number[]; readonly max: readonly number[] } = NEW_BOUNDS): Promise<Placed> {
  await page.keyboard.press("Home");
  const canvas = await page.getByLabel("Plan view", { exact: true }).boundingBox();
  if (canvas === null) throw new Error("the plan view is not laid out");
  return placed(canvas, frame(bounds, canvas.width, canvas.height));
}

/**
 * C1-AMEND (b), fixed before any run that reads three's memory counts: a T on the 2,048 level's one +x ramp takes the
 * full +z batch from 1,024 slots to 2,048, so three's attributes grow by the 1,024 new slots' matrices (16 floats, 64
 * bytes) and colours (3 floats, 12 bytes), 77,824 bytes, and the total by the same; every other count stays as it was.
 */
const GROWTH_BYTES = 1_024 * (64 + 12);

/** What the development page's hook reads of the views (main.ts). */
type Read = { readonly memory: Readonly<Record<string, number>>; readonly slots: Readonly<Record<string, number>>; readonly everyDrew: number; readonly times: number; readonly limit: number | null; readonly pawn: readonly number[] | null };

/** Where the 3D view's own pawn group stands (the development page's hook), or null while it is hidden. */
const standing = (page: Page): Promise<readonly number[] | null> => page.evaluate(() => (window as unknown as { readonly __shambleViews: { read(): Read } }).__shambleViews.read().pawn);

/** A level's text opened by Open, set into its box as a paste leaves it: Playwright's typing of 100 KB stalls. */
async function openText(page: Page, text: string): Promise<void> {
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await page.getByRole("textbox", { name: "The level's text to open", exact: true }).evaluate((area, value) => void ((area as HTMLTextAreaElement).value = value), text);
  await page.getByRole("button", { name: "Open this text", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(OPENED);
}

/** A key or a left press of the plan view through the page's own handlers; then a frame that drew both views, and what they read. */
async function reading(page: Page, act: { readonly key?: string; readonly ctrl?: boolean; readonly at?: readonly [number, number] }): Promise<Read> {
  return page.evaluate(async ({ key, ctrl, at }) => {
    const hook = (window as unknown as { readonly __shambleViews: { read(): Read } }).__shambleViews;
    const before = hook.read().everyDrew;
    if (key !== undefined) window.dispatchEvent(new KeyboardEvent("keydown", { key, ctrlKey: ctrl === true }));
    for (const type of at === undefined ? [] : ["pointerdown", "pointerup"]) {
      document.querySelector("canvas.plan")?.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: at?.[0] ?? 0, clientY: at?.[1] ?? 0, button: 0, pointerId: 1 }));
    }
    for (let frames = 0; hook.read().everyDrew === before; frames += 1) {
      if (frames === 60) throw new Error("no frame drew both views");
      await new Promise((done) => requestAnimationFrame(done));
    }
    return hook.read();
  }, act);
}

/**
 * One round of the leak check, in the page: 198 seeded actions (a press at a cell's middle, which selects its shape
 * or, where a delete left the cell bare, the bounds; T; Delete; a typed height), then bare ground pressed and the
 * bounds' width typed; then undo until nothing is left to undo. A real frame after each, so each state is drawn.
 */
async function round(page: Page, cells: readonly (readonly [number, number])[], ground: readonly [number, number]): Promise<void> {
  await page.evaluate(
    async ({ cells, ground }) => {
      let seed = 20_261_206;
      const next = (below: number): number => {
        seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
        return seed % below;
      };
      const frame = (): Promise<unknown> => new Promise((done) => requestAnimationFrame(done));
      const press = ([x, y]: readonly [number, number]): void => {
        for (const type of ["pointerdown", "pointerup"]) document.querySelector("canvas.plan")?.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0, pointerId: 1 }));
      };
      const key = (name: string, ctrlKey = false): boolean => window.dispatchEvent(new KeyboardEvent("keydown", { key: name, ctrlKey }));
      const typed = (name: string, value: string): void => {
        const input = document.querySelector<HTMLInputElement>(`.inspector input[name="${name}"]`);
        if (input === null) throw new Error(`no field ${name}`);
        input.value = value;
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
      };
      for (let at = 0; at < 198; at += 1) {
        const pick = next(20);
        if (pick < 9) press(cells[next(cells.length)] ?? ground);
        else if (pick < 12) key("t");
        else if (pick < 15) key("Delete");
        else typed("height", String(1 + next(8) / 2));
        await frame();
      }
      press(ground);
      await frame();
      typed("width", "208");
      await frame();
      const undo = [...document.querySelectorAll("button")].find((button) => button.textContent === "Undo");
      for (let undone = 0; undo?.disabled === false; undone += 1) {
        if (undone === 400) throw new Error("undo never ran out");
        key("z", true);
        await frame();
      }
    },
    { cells, ground },
  );
}

/** A drag of the left button between two points of the page. */
async function drag(page: Page, from: [number, number], to: [number, number]): Promise<void> {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 6 });
  await page.mouse.up();
}

/** The tool's page opened in `context`, its errors kept. */
async function toolPage(context: BrowserContext): Promise<{ readonly page: Page; readonly errors: string[] }> {
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  return { page, errors };
}

/**
 * The plan view's pixel at a point of the canvas, in CSS pixels: red, green, blue and alpha. Each point read lies
 * inside a shape or between the grid's lines, which fall on whole and half metres (view/plan.ts, `#grid`), and clear
 * of the spawn and of the selection's handles.
 */
const pixel = (page: Page, [x, y]: [number, number]): Promise<number[] | null> =>
  page.evaluate(
    ({ sx, sy }) => {
      const canvas = document.querySelector("canvas.plan");
      if (!(canvas instanceof HTMLCanvasElement)) return null;
      const ratio = canvas.width / canvas.getBoundingClientRect().width;
      const data = canvas.getContext("2d")?.getImageData(Math.floor(sx * ratio), Math.floor(sy * ratio), 1, 1).data;
      return data === undefined ? null : [...data];
    },
    { sx: x, sy: y },
  );

test("a box drawn by the mouse on a new level, moved, its width typed; undo and redo; Escape drops a drag", async ({ page }) => {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  const at = await framed(page);
  const label = page.locator(".plan-label");
  const title = page.locator(".inspector-title");
  const [undo, redo] = [page.getByRole("button", { name: "Undo", exact: true }), page.getByRole("button", { name: "Redo", exact: true })];

  // Box (B), and a drag between two points a little off the 0.5 m snap: the box from (-4, -4) to (4, 2), 3 m tall.
  await page.keyboard.press("b");
  await expect(page.getByRole("button", { name: "Box", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(...at.onPage(-4.1, -3.9));
  await page.mouse.down();
  await page.mouse.move(...at.onPage(4.1, 2.1), { steps: 8 });
  await expect(label).toBeVisible();
  await expect(label).toHaveText("8 × 6 m");
  await page.mouse.up();
  await expect(label).toBeHidden();
  await expect(title).toHaveText("Box box_1");
  expect(await numbers(page)).toEqual(["-4", "-4", "8", "6", "3", "0"]);
  await expect.poll(() => pixel(page, at.onCanvas(-2, -2))).toEqual(ONLY_SHAPE);

  // Select (V), and the box dragged by (2, 3) from a point inside it clear of spawn_1 at (0, 0), whose dot a press
  // there would take (E3b): its corner at (-2, -1), its size kept, its old place empty.
  await page.keyboard.press("v");
  await page.mouse.move(...at.onPage(0, -2));
  await page.mouse.down();
  await page.mouse.move(...at.onPage(2, 1), { steps: 8 });
  await expect(label).toHaveText("x +2 m, z +3 m");
  await page.mouse.up();
  await expect(title).toHaveText("Box box_1");
  expect(await numbers(page)).toEqual(["-2", "-1", "8", "6", "3", "0"]);
  await expect.poll(() => pixel(page, at.onCanvas(-3.25, -3.25))).toEqual(GROUND);
  await expect.poll(() => pixel(page, at.onCanvas(4, 3))).toEqual(ONLY_SHAPE);

  // Its width typed: one more step. Undo and redo take back and give again, one step each.
  await field(page, "width").fill("10");
  await field(page, "width").press("Enter");
  expect(await numbers(page)).toEqual(["-2", "-1", "10", "6", "3", "0"]);
  await undo.click();
  expect(await numbers(page)).toEqual(["-2", "-1", "8", "6", "3", "0"]);
  await undo.click();
  expect(await numbers(page)).toEqual(["-4", "-4", "8", "6", "3", "0"]);
  await redo.click();
  await redo.click();
  expect(await numbers(page)).toEqual(["-2", "-1", "10", "6", "3", "0"]);

  // Box again, a drag begun and Escape pressed: the label goes, and the release draws nothing.
  await page.keyboard.press("b");
  await page.mouse.move(...at.onPage(10, 10));
  await page.mouse.down();
  await page.mouse.move(...at.onPage(14, 14), { steps: 6 });
  await expect(label).toHaveText("4 × 4 m");
  await page.keyboard.press("Escape");
  await expect(label).toBeHidden();
  await page.mouse.up();
  await expect(title).toHaveText("Box box_1");
  await expect.poll(() => pixel(page, at.onCanvas(12.25, 12.25))).toEqual(GROUND);
  // So the next undo takes back the width, and two more the move and the box: then nothing is left to undo.
  await undo.click();
  expect(await numbers(page)).toEqual(["-2", "-1", "8", "6", "3", "0"]);
  await undo.click();
  await undo.click();
  await expect(title).toHaveText("The level's bounds");
  await expect(undo).toBeDisabled();
  expect(errors).toEqual([]);
});

test("a handle's drag moves its side; a click selects; a ramp turned by T; the wheel zooms about the cursor, the middle button pans, Home frames", async ({ page }) => {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  const at = await framed(page);
  const plan = page.getByLabel("Plan view", { exact: true });
  const label = page.locator(".plan-label");
  const title = page.locator(".inspector-title");
  const side = (toward: string) => page.getByRole("button", { name: `rises toward ${toward}`, exact: true });

  // A box from (-4, -4) to (4, 2); then Select (V). Over the box's east handle the cursor names it, and its drag to
  // x 6.1 moves the east side alone, snapped to x 6.
  await page.keyboard.press("b");
  await drag(page, at.onPage(-4.1, -3.9), at.onPage(4.1, 2.1));
  await expect(title).toHaveText("Box box_1");
  await page.keyboard.press("v");
  await page.mouse.move(...at.onPage(4, -1));
  await expect(plan).toHaveAttribute("data-cursor", "e");
  await page.mouse.down();
  await page.mouse.move(...at.onPage(6.1, -1), { steps: 6 });
  await expect(label).toHaveText("10 × 6 m");
  await page.mouse.up();
  expect(await numbers(page)).toEqual(["-4", "-4", "10", "6", "3", "0"]);

  // A click on empty ground selects the bounds; a click on the box selects it and moves nothing.
  await page.mouse.click(...at.onPage(20, 20));
  await expect(title).toHaveText("The level's bounds");
  await page.mouse.click(...at.onPage(0, -2));
  await expect(title).toHaveText("Box box_1");
  expect(await numbers(page)).toEqual(["-4", "-4", "10", "6", "3", "0"]);

  // Ramp (R): a drag longer along x, toward +x, makes a ramp 1 m high rising toward +x. T turns it a quarter, to +z;
  // undo turns it back. Its top is the level's lowest, so it takes the darkest grey, and the box the lightest.
  await page.keyboard.press("r");
  await drag(page, at.onPage(-20.1, 9.9), at.onPage(-11.9, 14.1));
  await expect(title).toHaveText("Ramp ramp_1");
  expect(await numbers(page)).toEqual(["-20", "10", "8", "4", "1", "0"]);
  await expect(side("+x")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("t");
  await expect(side("+z")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Control+z");
  await expect(side("+x")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => pixel(page, at.onCanvas(-18.25, 13.25))).toEqual(LOWEST_SHAPE);
  await expect.poll(() => pixel(page, at.onCanvas(-2, -2))).toEqual(ONLY_SHAPE);

  // One wheel of 1,000 pixels toward him at (8, 8): the view grows by e to the 150 times 0.0015 (the most an event
  // takes), (8, 8) staying under the cursor. Box (B) and a drag where that view puts (10, 10) and (14, 13) make that
  // box: without the zoom it would come out at (10.5, 10.5) to (15.5, 14), without the cap at (8.5, 8.5) to (9.5, 9.5).
  // The cursor stands on whole pixels, so the canvas point the view is zoomed about is the page's own.
  // The canvas keeps a note of each wheel it gets: it gets one, of at least the 150 pixels the cap takes.
  await plan.evaluate((canvas: HTMLElement) => {
    const seen: number[] = [];
    Object.assign(canvas, { wheelsSeen: seen });
    canvas.addEventListener("wheel", (event) => seen.push(event.deltaMode === 0 ? event.deltaY : Number.NaN));
  });
  const wheelsSeen = (): Promise<number[]> => plan.evaluate((canvas: HTMLElement) => [...(canvas as unknown as { readonly wheelsSeen: readonly number[] }).wheelsSeen]);
  const [wheelX, wheelY] = at.onPage(8, 8).map(Math.round) as [number, number];
  await page.mouse.move(wheelX, wheelY);
  await page.mouse.wheel(0, -1000);
  await expect.poll(async () => (await wheelsSeen()).length).toBe(1);
  expect((await wheelsSeen())[0]).toBeLessThanOrEqual(-150);
  const zoomed = placed(at.canvas, zoomAbout(at.view, wheelX - at.canvas.x, wheelY - at.canvas.y, Math.exp(150 * 0.0015)));
  await page.keyboard.press("b");
  await drag(page, zoomed.onPage(10.1, 10.1), zoomed.onPage(13.9, 12.9));
  await expect(title).toHaveText("Box box_2");
  expect(await numbers(page)).toEqual(["10", "10", "4", "3", "3", "0"]);

  // The middle button held and moved 60 pixels right and 40 down pans the view with it, selecting nothing; a box
  // drawn after lands from (-20, -20) to (-16, -17), where it would be at (-14, -16) to (-9.5, -12.5) had the view not
  // moved.
  const [panX, panY] = zoomed.onPage(-12, -24).map(Math.round) as [number, number];
  await page.mouse.move(panX, panY);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(panX + 60, panY + 40, { steps: 4 });
  await expect(plan).toHaveAttribute("data-cursor", "pan");
  await page.mouse.up({ button: "middle" });
  await expect(title).toHaveText("Box box_2");
  const panned = placed(at.canvas, panBy(zoomed.view, 60, 40));
  await drag(page, panned.onPage(-20.1, -20.1), panned.onPage(-15.9, -16.9));
  await expect(title).toHaveText("Box box_3");
  expect(await numbers(page)).toEqual(["-20", "-20", "4", "3", "3", "0"]);

  // Select (V), a click on empty ground, then Home: the level framed again, a click where the framed view puts
  // (12, 11.5) selects box_2. Had Home left the view as it was, that click would land on empty ground at about (4.9, 6.6).
  await page.keyboard.press("v");
  await page.mouse.click(...panned.onPage(0, 20));
  await expect(title).toHaveText("The level's bounds");
  await page.keyboard.press("Home");
  await page.mouse.click(...at.onPage(12, 11.5));
  await expect(title).toHaveText("Box box_2");
  expect(await numbers(page)).toEqual(["10", "10", "4", "3", "3", "0"]);

  // The 3D view (E2b): a click on the ramp's slope selects it there, in the inspector and in the plan view, where the
  // cursor on the ramp's east side, plain while box_2 was selected, now names that side's handle. Box_3, moved 65 m by
  // its typed corner, is met where the 3D view now shows its top; a click on its old place meets nothing (the bounds).
  const project = (point: readonly [number, number, number]): Promise<[number, number]> =>
    page.evaluate((world) => (window as unknown as { readonly __shambleViews: { project(at: readonly number[]): [number, number] } }).__shambleViews.project(world), point);
  await page.mouse.move(...at.onPage(-12, 12));
  await expect(plan).toHaveAttribute("data-cursor", "");
  await page.mouse.click(...(await project([-16, 0.4, 12])));
  await expect(title).toHaveText("Ramp ramp_1");
  await page.mouse.move(...at.onPage(-12, 12));
  await expect(plan).toHaveAttribute("data-cursor", "e");
  await page.mouse.click(...at.onPage(-18, -18.5));
  await expect(title).toHaveText("Box box_3");
  for (const name of ["x", "z"] as const) {
    await field(page, name).fill("26");
    await field(page, name).press("Enter");
  }
  expect(await numbers(page)).toEqual(["26", "26", "4", "3", "3", "0"]);
  await page.mouse.click(...(await project([-18, 0, -18.5])));
  await expect(title).toHaveText("The level's bounds");
  await page.mouse.click(...(await project([28, 2.9, 27.5])));
  await expect(title).toHaveText("Box box_3");
  expect(errors).toEqual([]);
});

test("a small selected shape: a drag from its middle moves it, and its handle just outside it moves its side by the drag alone", async ({ page }) => {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  const at = await framed(page);
  const plan = page.getByLabel("Plan view", { exact: true });
  const title = page.locator(".inspector-title");

  // A box 2 m by 2 m from (10, 10), drawn and so selected. At the framed view it is under three handle sides on the
  // screen, so its handles stand just outside it. Then Select (V).
  await page.keyboard.press("b");
  await drag(page, at.onPage(9.9, 9.9), at.onPage(12.1, 12.1));
  await expect(title).toHaveText("Box box_1");
  expect(await numbers(page)).toEqual(["10", "10", "2", "2", "3", "0"]);
  expect(smallOnScreen({ id: "box_1", type: "box", min: [10, 0, 10], max: [12, 3, 12] }, at.view)).toBe(true);
  await page.keyboard.press("v");

  // Over its middle the cursor says move, and a drag from there 3 m east moves it, its size kept. Before the fix the
  // handles' reach covered the whole of it, and the same drag resized it.
  await page.mouse.move(...at.onPage(11, 11));
  await expect(plan).toHaveAttribute("data-cursor", "move");
  await page.mouse.down();
  await page.mouse.move(...at.onPage(14, 11), { steps: 6 });
  await page.mouse.up();
  expect(await numbers(page)).toEqual(["13", "10", "2", "2", "3", "0"]);

  // Its east handle stands OUTSIDE pixels beyond its east side. Taken there and dragged 2 m east, the side moves 2 m,
  // to a width of 4. Had the side gone to the pointer, as before the fix, it would be 4.5.
  const [sideX, sideY] = at.onPage(15, 11);
  await page.mouse.move(sideX + OUTSIDE, sideY);
  await expect(plan).toHaveAttribute("data-cursor", "e");
  await page.mouse.down();
  await page.mouse.move(sideX + OUTSIDE + 2 * at.view.scale, sideY, { steps: 6 });
  await page.mouse.up();
  expect(await numbers(page)).toEqual(["13", "10", "4", "2", "3", "0"]);
  expect(errors).toEqual([]);
});

/** A new level's plan view framed by Home, its place and size read in the page as the plan view reads its own. */
async function framedInPage(page: Page): Promise<Placed> {
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  await page.keyboard.press("Home");
  const canvas = await page.getByLabel("Plan view", { exact: true }).evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left, y: top, width, height };
  });
  return placed(canvas, frame(NEW_BOUNDS, canvas.width, canvas.height));
}

type Ends = readonly [readonly [number, number], readonly [number, number]];

/**
 * A box drawn by Box that proves which step it took (plan-snap S4, ADV-SNAP3-3). Of the whole pixels near the world
 * points `from` and `to`, the first pair whose box at `step` differs in size from its box at each step in `wrong` (the
 * step in use before, 0.5 and the millimetre: the steps a wrong build could take), every box worked out from those
 * pixels by the plan view's own math, never from the world points; that pair is drawn, Alt held at the release when
 * `alt`. Before the release the label beside the cursor must read its size at `step` (the preview's step, TE-SNAP-1),
 * and after it the inspector its box at `step`.
 */
async function drawProving(page: Page, at: Placed, from: [number, number], to: [number, number], step: number, wrong: readonly number[], alt = false): Promise<void> {
  const pixels = (shift: number): Ends => {
    const [a, b] = [at.onPage(...from), at.onPage(...to)];
    return [[Math.round(a[0]) + shift, Math.round(a[1]) + shift], [Math.round(b[0]) + shift, Math.round(b[1]) + shift]];
  };
  const corner = ([px, py]: readonly [number, number], by: number): [number, number] => {
    const [x, z] = toWorld(at.view, px - at.canvas.x, py - at.canvas.y);
    return [snap(x, by), snap(z, by)];
  };
  const box = ([a, b]: Ends, by: number): string => {
    const [[ax, az], [bx, bz]] = [corner(a, by), corner(b, by)];
    const [lowX, lowZ] = [Math.min(ax, bx), Math.min(az, bz)];
    return [lowX, lowZ, exact(Math.max(ax, bx), 0, lowX), exact(Math.max(az, bz), 0, lowZ)].map(shown).join(" ");
  };
  const size = (ends: Ends, by: number): string => box(ends, by).split(" ").slice(2).join(" ");
  const shift = [...Array(12).keys()].find((each) => wrong.every((other) => size(pixels(each), other) !== size(pixels(each), step)));
  expect(shift, `a draw that tells ${step} m from ${wrong.join(", ")}`).toBeDefined();
  const [a, b] = pixels(shift ?? 0);
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move(...b, { steps: 4 });
  if (alt) await page.keyboard.down("Alt");
  const [width, length] = size([a, b], step).split(" ");
  await expect(page.locator(".plan-label"), "the label takes the step the release takes").toHaveText(`${width} × ${length} m`);
  await page.mouse.up();
  if (alt) await page.keyboard.up("Alt");
  expect((await numbers(page)).slice(0, 4).join(" ")).toBe(box([a, b], step));
}

test("the snap: keys work right after a click on Snap; Snap off draws to the millimetre, on by G to 0.5 m; Alt held at the release does the other; with Snap off the grid follows the step", async ({ context }) => {
  needsBuild();
  const { page, errors } = await toolPage(context);
  const at = await framedInPage(page);
  const snapOn = page.getByLabel("Snap", { exact: true });
  await expect(snapOn).toBeChecked();
  // Snap clicked off, then B and G at once, the checkbox focused: Box is pressed and Snap ticked again (plan-snap S3).
  await snapOn.click();
  await expect(snapOn).toBeFocused();
  await expect(snapOn).not.toBeChecked();
  await page.keyboard.press("b");
  await expect(page.getByRole("button", { name: "Box", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("g");
  await expect(snapOn).toBeChecked();
  // The snap is the page's setting: its changes make no undo entry (plan-snap §1.3, TE-SNAP-3).
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  // The four cells: off by the checkbox, the millimetre; on by G, 0.5; Alt held at the release: off, 0.5; on, the millimetre.
  await snapOn.click();
  await drawProving(page, at, [-20.3, -20.3], [-14.6, -16.2], 0.001, [0.5, 0.01]);
  await page.keyboard.press("g");
  await expect(snapOn).toBeChecked();
  await drawProving(page, at, [-10.3, -20.3], [-4.6, -16.2], 0.5, [0.001, 0.01]);
  await page.keyboard.press("g");
  await expect(snapOn).not.toBeChecked();
  await drawProving(page, at, [0.3, -20.3], [5.6, -16.2], 0.5, [0.001, 0.01], true);
  await page.keyboard.press("g");
  await expect(snapOn).toBeChecked();
  await drawProving(page, at, [10.3, -20.3], [15.6, -16.2], 0.001, [0.5, 0.01], true);
  // With Snap off the grid follows the snap step still (plan.ts's header, TE-SNAP-2): at 2 m, a line at x 2, none at x 1,
  // read on a row clear of the boxes and the spawn.
  await page.getByLabel("Snap presets", { exact: true }).selectOption("2");
  await snapOn.click();
  await expect(snapOn).not.toBeChecked();
  const column = (x: number): [number, number] => [Math.floor(at.onCanvas(x, 21.3)[0]) + 0.5, at.onCanvas(x, 21.3)[1]];
  await expect.poll(() => pixel(page, column(2))).not.toEqual(GROUND);
  await expect.poll(() => pixel(page, column(1))).toEqual(GROUND);
  expect(errors).toEqual([]);
});

test("the snap step typed: taken by Enter or by a press on the plan view, boxes land on it; no step, or Escape, puts it back; a G typed stays text; a preset; the list's keys and [ and ] from the step in use", async ({ context }) => {
  needsBuild();
  const { page, errors } = await toolPage(context);
  const at = await framedInPage(page);
  const [step, presets, plan] = [page.getByLabel("Snap step", { exact: true }), page.getByLabel("Snap presets", { exact: true }), page.getByLabel("Plan view", { exact: true })];
  // 0.01 and Enter: taken, the focus on the plan view, so B works at once; the box lands on 0.01 steps.
  await step.fill("0.01");
  await step.press("Enter");
  await expect(step).toHaveValue("0.01");
  await expect(plan).toBeFocused();
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await page.keyboard.press("b");
  await drawProving(page, at, [-20.3, -20.3], [-14.6, -16.2], 0.01, [0.5, 0.001]);
  // 0.02 typed and not taken: the draw's press takes it, the box leaving the focus, and the box lands on 0.02 steps.
  await step.fill("0.02");
  await drawProving(page, at, [-10.3, -20.3], [-4.6, -16.2], 0.02, [0.01, 0.5, 0.001]);
  await expect(step).toHaveValue("0.02");
  // No step and Enter: the step in use comes back and the line says why; 0.7 and Escape: back, the focus on the plan view.
  await step.fill("abc");
  await step.press("Enter");
  await expect(step).toHaveValue("0.02");
  await expect(page.locator("#status")).toHaveText(STEP_RANGE);
  await step.fill("0.7");
  await step.press("Escape");
  await expect(step).toHaveValue("0.02");
  await expect(plan).toBeFocused();
  // A G typed in the box is the box's: Snap stays ticked.
  await step.fill("0.0");
  await step.press("g");
  await expect(step).toHaveValue("0.0g");
  await expect(page.getByLabel("Snap", { exact: true })).toBeChecked();
  await step.press("Escape");
  // A preset sets the step, and the list reads Presets again; from a typed 0.3, [ goes to 0.25 and ] to 0.5.
  await presets.selectOption("0.1");
  await expect(step).toHaveValue("0.1");
  await expect(presets).toHaveValue("");
  // The list's keys step from the step in use, as far as a list that showed the step would move (AD-SNAP-1, EA-SNAP-1).
  const listKeys = [["ArrowDown", "0.25"], ["ArrowUp", "0.1"], ["ArrowUp", "0.05"], ["ArrowRight", "0.1"], ["PageDown", "1"], ["End", "2"], ["ArrowLeft", "1"], ["PageUp", "0.1"], ["Home", "0.01"]] as const;
  for (const [key, near] of listKeys) {
    await presets.press(key);
    await expect(step).toHaveValue(near);
  }
  await expect(presets).toHaveValue("");
  for (const [key, near] of [["[", "0.25"], ["]", "0.5"]] as const) {
    await step.fill("0.3");
    await step.press("Enter");
    await page.keyboard.press(key);
    await expect(step).toHaveValue(near);
  }
  expect(errors).toEqual([]);
});

test("a box placed, dragged and its width typed, and a turned ramp, copied and opened in a fresh page: they come back with their numbers", async ({ context }) => {
  needsBuild();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const first = await toolPage(context);
  const { page } = first;
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  const at = await framed(page);
  const title = page.locator(".inspector-title");

  // His E2 Brave line, by the mouse: a box placed on the grid, dragged by (2, 3), its width typed. Then a ramp,
  // turned by T to rise toward +z.
  await page.keyboard.press("b");
  await drag(page, at.onPage(-4.1, -3.9), at.onPage(4.1, 2.1));
  await page.keyboard.press("v");
  await drag(page, at.onPage(0, -2), at.onPage(2, 1));
  await field(page, "width").fill("10");
  await field(page, "width").press("Enter");
  expect(await numbers(page)).toEqual(["-2", "-1", "10", "6", "3", "0"]);
  // The width's field still has the keys, so the Ramp button, not R; the drag gives the canvas the keys for T.
  await page.getByRole("button", { name: "Ramp", exact: true }).click();
  await drag(page, at.onPage(-20.1, 9.9), at.onPage(-11.9, 14.1));
  await expect(title).toHaveText("Ramp ramp_1");
  await page.keyboard.press("t");
  await expect(page.getByRole("button", { name: "rises toward +z", exact: true })).toHaveAttribute("aria-pressed", "true");

  // Copy: the clipboard holds the level's text.
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(COPIED);
  const text = await page.evaluate(() => navigator.clipboard.readText());

  // A fresh page of the tool opens that text: the box and the ramp come back where they were, in their greys, each
  // with its numbers, and the fresh page's own copy is the same text byte for byte.
  const second = await toolPage(context);
  const fresh = second.page;
  // The clipboard answers the page in front.
  await fresh.bringToFront();
  await fresh.getByRole("button", { name: "Open", exact: true }).click();
  await fresh.getByRole("textbox", { name: "The level's text to open", exact: true }).fill(text);
  await fresh.getByRole("button", { name: "Open this text", exact: true }).click();
  await expect(fresh.locator("#status")).toHaveText(OPENED);
  const there = await framed(fresh);
  await expect.poll(() => pixel(fresh, there.onCanvas(3, 3.25))).toEqual(ONLY_SHAPE);
  await expect.poll(() => pixel(fresh, there.onCanvas(-18.25, 13.25))).toEqual(LOWEST_SHAPE);
  await fresh.mouse.click(...there.onPage(3, 3.25));
  await expect(fresh.locator(".inspector-title")).toHaveText("Box box_1");
  expect(await numbers(fresh)).toEqual(["-2", "-1", "10", "6", "3", "0"]);
  await fresh.mouse.click(...there.onPage(-18.25, 13.25));
  await expect(fresh.locator(".inspector-title")).toHaveText("Ramp ramp_1");
  expect(await numbers(fresh)).toEqual(["-20", "10", "8", "4", "1", "0"]);
  await expect(fresh.getByRole("button", { name: "rises toward +z", exact: true })).toHaveAttribute("aria-pressed", "true");
  await fresh.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(fresh.locator("#status")).toHaveText(COPIED);
  expect(await fresh.evaluate(() => navigator.clipboard.readText())).toBe(text);
  expect([...first.errors, ...second.errors]).toEqual([]);
});

test("the leak check: 200 seeded actions and their undos, the 2,048 level's T between, twice; memory back to the baseline, the T's growth exact", async ({ page }) => {
  needsBuild();
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  const [leak, over] = [measureLevel(MEASURE.leak), measureLevel(MEASURE.over)];
  await openText(page, measureText(MEASURE.leak));
  const view = await framed(page, leak.bounds);
  const cells = leak.shapes.map((shape) => view.onPage((shape.min[0] + shape.max[0]) / 2, (shape.min[2] + shape.max[2]) / 2));
  // Bare ground inside the bounds, clear of every cell and of the spawns at z -8, whose dots a press takes (E3b).
  const ground = view.onPage(-2, 26);
  // The pawn shown and carried from the plan view's centre, the bounds' middle, to bare ground at (-3, -3), more than its
  // 8 pixels clear of every cell's middle, of the spawns and of the ground point, before the baseline: every reset, edit
  // and undo of the rounds then stands it again (ADV-E4-3).
  await reading(page, { key: "p" });
  await drag(page, view.onPage(96, 8), view.onPage(-3, -3));
  await expect.poll(() => standing(page)).toEqual([-3, 0, -3]);
  // The reading's state: the outline drawn once (a shape selected, then bare ground pressed, so the bounds), the views
  // framed by Home.
  const settled = async (): Promise<Read> => {
    await reading(page, { at: cells[0] ?? ground });
    await reading(page, { at: ground });
    await expect(page.locator(".inspector-title")).toHaveText("The level's bounds");
    return reading(page, { key: "Home" });
  };
  const baseline = await settled();
  const after: Read[] = [];
  for (const _ of [1, 2]) {
    await round(page, cells, ground);
    await openText(page, measureText(MEASURE.over));
    const there = await framed(page, over.bounds);
    // The +x ramp, shape 1,023 (measure.test.ts): selected, then turned toward +z, the full batch's side.
    const selected = await reading(page, { at: there.onPage(190, 46) });
    // The Open started the corner's times afresh: the round's hundreds of drawn frames are none of them (LOOP-LOAD).
    expect(selected.times).toBeLessThan(LEAST_TIMES);
    const turned = await reading(page, { key: "t" });
    expect([selected.slots["+z"], turned.slots["+z"]]).toEqual([1_024, 2_048]);
    const growth = Object.fromEntries(Object.keys(selected.memory).map((name) => [name, (turned.memory[name] ?? 0) - (selected.memory[name] ?? 0)]));
    expect(growth).toEqual({ ...Object.fromEntries(Object.keys(growth).map((name) => [name, 0])), attributesSize: GROWTH_BYTES, total: GROWTH_BYTES });
    await reading(page, { key: "z", ctrl: true });
    await openText(page, measureText(MEASURE.leak));
    after.push(await settled());
  }
  const [first, second] = after;
  console.log(`leak check: baseline ${JSON.stringify(baseline.memory)}; after the rounds ${JSON.stringify(first?.memory)}, ${JSON.stringify(second?.memory)}; the uniform-buffer limit ${baseline.limit}`);
  // The first round may leave the programs three compiled for what it drew; the second leaves every count as it was.
  const lessPrograms = (read?: Read): Record<string, number> => ({ ...read?.memory, programs: 0, programsSize: 0, total: (read?.memory["total"] ?? 0) - (read?.memory["programsSize"] ?? 0) });
  expect(lessPrograms(first)).toEqual(lessPrograms(baseline));
  expect(second?.memory).toEqual(first?.memory);
  expect([first?.slots, second?.slots]).toEqual([baseline.slots, baseline.slots]);
});

test("his right-click menu: a typed number in its line; its item focused, kept there by Tab and a press on its line, then the plan view; keys off while open; Escape closes it alone, wherever the focus is; off outside the bounds; a press, a right-click or the wheel outside only closes it; a right drag moves nothing; the ring under its spawn's arrow", async ({ page }) => {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  const at = await framed(page);
  const plan = page.getByLabel("Plan view", { exact: true });
  const item = page.getByRole("menuitem", { name: "Play from here", exact: true });
  const line = page.locator(".menu-line");
  const title = page.locator(".inspector-title");
  const undo = page.getByRole("button", { name: "Undo", exact: true });

  // [AD-E3-1] The new level's one spawn, at its middle, faces 0, down the screen, and Play starts there, so it is ringed.
  // 10 px below its centre, where the ring crosses its arrow, the arrow lies over the ring: the spawn's white, not blue.
  const [spawnX, spawnY] = at.onCanvas(0, 0);
  await expect.poll(() => pixel(page, [spawnX, spawnY + 10])).toEqual(SPAWN);
  // A box drawn, 4 m across and 3 m tall, and selected.
  await page.keyboard.press("b");
  await drag(page, at.onPage(4.1, 4.1), at.onPage(7.9, 7.9));
  await expect(title).toHaveText("Box box_1");
  // [C1] Its height typed and not yet taken, then a right-click on it: the right press takes the plan view's focus
  // first, so the number is in the level when the line reads it. The focus is on the item while the menu is open.
  await field(page, "height").fill("4.25");
  await page.mouse.click(...at.onPage(6, 6), { button: "right" });
  await expect(item).toBeFocused();
  await expect(line).toHaveText(/^From x [56]\.\d{3} m, z [56]\.\d{3} m, standing at 4\.250 m\.$/);
  expect(await field(page, "height").inputValue()).toBe("4.25");
  // The tool's keys are off while it is open: R takes no Ramp.
  await page.keyboard.press("r");
  await expect(page.getByRole("button", { name: "Ramp", exact: true })).toHaveAttribute("aria-pressed", "false");
  // [EA-E3-1, AD-E3-2] It holds the keyboard: Shift+Tab and Tab leave the focus on its item, so nothing under it takes
  // a key while it is open, and a press on its line leaves the focus there too.
  await page.keyboard.press("Shift+Tab");
  await expect(item).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(item).toBeFocused();
  await line.click();
  await expect(item).toBeFocused();
  // [EA-E3-2] Escape closes it wherever the focus is: here, on none of the page's elements.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  // Escape closes the menu alone: the tool's keys, which listen on the window, never hear it, and the focus is back on
  // the plan view. With the menu closed, they hear the next one.
  await page.evaluate(() => {
    const kept = window as unknown as { __escapes: number };
    kept.__escapes = 0;
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") kept.__escapes += 1;
    });
  });
  const escapes = (): Promise<number> => page.evaluate(() => (window as unknown as { __escapes: number }).__escapes);
  await page.keyboard.press("Escape");
  await expect(item).toBeHidden();
  await expect(plan).toBeFocused();
  expect(await escapes()).toBe(0);
  await page.keyboard.press("Escape");
  expect(await escapes()).toBe(1);

  // A metre past the bounds' east side, on the canvas still: the item is off, the reason its line.
  await page.mouse.click(...at.onPage(31, 0), { button: "right" });
  await expect(item).toHaveAttribute("aria-disabled", "true");
  await expect(line).toHaveText(NOT_HERE);
  // [TE-E3-3] The wheel closes it.
  await page.mouse.wheel(0, 120);
  await expect(item).toBeHidden();
  await page.mouse.click(...at.onPage(31, 0), { button: "right" });
  await expect(item).toBeVisible();
  // A left drag begun outside the menu, Box still held: the press only closes the menu, the focus is back on the plan
  // view [AD-E3-2], and the drag draws nothing and selects nothing.
  await drag(page, at.onPage(-20.1, -20.1), at.onPage(-15.9, -15.9));
  await expect(item).toBeHidden();
  await expect(plan).toBeFocused();
  await expect(title).toHaveText("Box box_1");
  await expect.poll(() => pixel(page, at.onCanvas(-18.25, -18.25))).toEqual(GROUND);
  // Select, and a right press held and dragged across the box: the menu opens and the box stays where it was.
  await page.keyboard.press("v");
  const before = await numbers(page);
  await page.mouse.move(...at.onPage(6, 6));
  await page.mouse.down({ button: "right" });
  await page.mouse.move(...at.onPage(12, 12), { steps: 6 });
  await page.mouse.up({ button: "right" });
  await expect(item).toBeVisible();
  // [TE-E3-3] A right-click outside its box closes it and opens none.
  await page.mouse.click(...at.onPage(-20, 20), { button: "right" });
  await expect(item).toBeHidden();
  expect(await numbers(page)).toEqual(before);
  // Two steps to undo, the height and the box: nothing else was made.
  await undo.click();
  await undo.click();
  await expect(title).toHaveText("The level's bounds");
  await expect(undo).toBeDisabled();
  expect(errors).toEqual([]);
});

/** The spawns of the level's text as Copy puts it on the clipboard. */
async function copiedSpawns(page: Page): Promise<{ readonly text: string; readonly spawns: readonly { readonly id: string; readonly at: number[]; readonly facing_deg: number }[] }> {
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(COPIED);
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return { text, spawns: (JSON.parse(text) as { spawns: { id: string; at: number[]; facing_deg: number }[] }).spawns };
}

test("spawns by mouse (E3b): a click places, a drag places where let go, the ring moves; a dot carried onto a step stands on it; a click selects; the turn handle aims; four undos and redos", async ({ context }) => {
  needsBuild();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { page, errors } = await toolPage(context);
  const at = await framed(page, SCENE_BOUNDS);
  const [title, label, facing] = [page.locator(".inspector-title"), page.locator(".plan-label"), page.locator('.inspector input[name="facing"]')];
  // Whole pixels, and the world points the plan view reads at them (plan-math.ts), as drawProving works them out.
  const pixelAt = (x: number, z: number): [number, number] => [Math.round(at.onPage(x, z)[0]), Math.round(at.onPage(x, z)[1])];
  const worldAt = ([px, py]: [number, number]): [number, number] => toWorld(at.view, px - at.canvas.x, py - at.canvas.y);
  const ringTop = (x: number, z: number): [number, number] => [at.onCanvas(x, z)[0], at.onCanvas(x, z)[1] - 10];
  await expect.poll(() => pixel(page, ringTop(-20, -0.9))).toEqual(ACCENT);
  // S, a click: spawn_1 at the click's 0.5 m snap, not its millimetre, facing 0. It sorts before street_1, so it takes the ring.
  await page.keyboard.press("s");
  const one = pixelAt(10.2, 10.2);
  const [w1x, w1z] = worldAt(one);
  const [x1, z1] = [snap(w1x, 0.5), snap(w1z, 0.5)];
  expect([snap(w1x, 0.001) === x1, snap(w1z, 0.001) === z1]).toEqual([false, false]);
  await page.mouse.click(...one);
  await expect(title).toHaveText("Spawn spawn_1");
  expect([await field(page, "x").inputValue(), await field(page, "z").inputValue(), await facing.inputValue()]).toEqual([shown(x1), shown(z1), "0"]);
  await expect.poll(() => pixel(page, ringTop(x1, z1))).toEqual(ACCENT);
  await expect.poll(() => pixel(page, ringTop(-20, -0.9))).not.toEqual(ACCENT);
  // A drag places spawn_2 where it is let go, not where it was pressed.
  const two = pixelAt(62.6, -10.6);
  const [w2x, w2z] = worldAt(two);
  const [x2, z2] = [snap(w2x, 0.5), snap(w2z, 0.5)];
  await drag(page, pixelAt(58.3, -14.3), two);
  await expect(title).toHaveText("Spawn spawn_2");
  expect([await field(page, "x").inputValue(), await field(page, "z").inputValue(), await facing.inputValue()]).toEqual([shown(x2), shown(z2), "0"]);
  // V, spawn_1 carried by its dot onto yard_step_055 (x 30 to 32, z -10 to -8, top 0.55): its point moved by the drag, snapped, on the step's top.
  await page.keyboard.press("v");
  const [from, to] = [worldAt(pixelAt(x1, z1)), worldAt(pixelAt(31, -9))];
  const carried = [snap(x1 + (to[0] - from[0]), 0.5), snap(z1 + (to[1] - from[1]), 0.5)];
  await drag(page, pixelAt(x1, z1), pixelAt(31, -9));
  await expect(title).toHaveText("Spawn spawn_1");
  expect((await copiedSpawns(page)).spawns.find(({ id }) => id === "spawn_1")?.at).toEqual([carried[0], 0.55, carried[1]]);
  // Its bottom reads the step's top, and a box's rows are hidden (TE-E3B-2). A click on bare ground gives the bounds; a
  // click on its dot, over the step, selects the spawn and not the step under it (TE-E3B-1).
  expect(await field(page, "bottom").inputValue()).toBe("0.55");
  await expect(field(page, "width")).toBeHidden();
  await page.mouse.click(...pixelAt(40, 0));
  await expect(title).toHaveText("The level's bounds");
  await page.mouse.click(...pixelAt(carried[0] ?? 0, carried[1] ?? 0));
  await expect(title).toHaveText("Spawn spawn_1");
  // A click on spawn_2's dot selects it and moves nothing (ADV-E3B2-1); its turn handle, 16 px down the screen, aims it 3 m along +x.
  await page.mouse.click(...pixelAt(x2, z2));
  await expect(title).toHaveText("Spawn spawn_2");
  expect([await field(page, "x").inputValue(), await field(page, "z").inputValue()]).toEqual([shown(x2), shown(z2)]);
  await page.mouse.move(pixelAt(x2, z2)[0], pixelAt(x2, z2)[1] + 16);
  await page.mouse.down();
  await page.mouse.move(...pixelAt(x2 + 3, z2), { steps: 6 });
  await expect(label).toHaveText("facing 90°");
  await page.mouse.up();
  await expect(facing).toHaveValue("90");
  const made = await copiedSpawns(page);
  // Four undos: the aim, the carry, then the two places; four redos give the same text back.
  await page.keyboard.press("Control+z");
  await expect(facing).toHaveValue("0");
  await page.keyboard.press("Control+z");
  await expect.poll(() => pixel(page, at.onCanvas(x1, z1))).toEqual(SPAWN);
  await page.keyboard.press("Control+z");
  await expect(title).toHaveText("The level's bounds");
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await expect.poll(() => pixel(page, ringTop(-20, -0.9))).toEqual(ACCENT);
  for (const _ of [1, 2, 3, 4]) await page.keyboard.press("Control+y");
  await expect(page.getByRole("button", { name: "Redo", exact: true })).toBeDisabled();
  expect((await copiedSpawns(page)).text).toBe(made.text);
  // Nothing selected now: a press where spawn_1's turn handle would be, 16 px down the screen from its dot over bare
  // ground, dragged along +x, turns nothing and moves nothing (plan.ts takes the selected spawn's handle alone).
  const tip = pixelAt(carried[0] ?? 0, carried[1] ?? 0);
  await drag(page, [tip[0], tip[1] + 16], pixelAt((carried[0] ?? 0) + 3, carried[1] ?? 0));
  expect((await copiedSpawns(page)).text).toBe(made.text);
  expect(errors).toEqual([]);
});

test("spawns by keys (E3b): S and a click in a New level; T turns it a quarter, Delete removes it; the last spawn refused in the rule's sentence; a typed facing turns its arrow", async ({ context }) => {
  needsBuild();
  const { page, errors } = await toolPage(context);
  await page.getByRole("button", { name: "New", exact: true }).click();
  const at = await framed(page);
  const [title, facing] = [page.locator(".inspector-title"), page.locator('.inspector input[name="facing"]')];
  // The Spawn button picks the tool and shows it pressed (TE-E3B-6).
  await page.getByRole("button", { name: "Spawn", exact: true }).click();
  await expect(page.getByRole("button", { name: "Spawn", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.mouse.click(...at.onPage(10, 10));
  await expect(title).toHaveText("Spawn spawn_2");
  await expect(facing).toHaveValue("0");
  await page.keyboard.press("t");
  await expect(facing).toHaveValue("270");
  await page.keyboard.press("Delete");
  await expect(title).toHaveText("The level's bounds");
  // A spawn placed half a metre from the ringed spawn_1 is selected and drawn over it and its ring (AD-E3B-1).
  await page.mouse.click(...at.onPage(0.5, 0));
  await expect(title).toHaveText("Spawn spawn_2");
  await expect.poll(() => pixel(page, at.onCanvas(0.5, 0))).toEqual(ACCENT);
  await page.keyboard.press("Delete");
  await expect(title).toHaveText("The level's bounds");
  // spawn_1, the level's last spawn, selected by its dot: Delete is refused in the rule's own sentence, the spawn kept.
  await page.keyboard.press("v");
  await page.mouse.click(...at.onPage(0, 0));
  await expect(title).toHaveText("Spawn spawn_1");
  await page.keyboard.press("Delete");
  await expect(page.locator("#status")).toHaveText(LAST_SPAWN);
  await expect(title).toHaveText("Spawn spawn_1");
  // Facing 45 typed: its arrow leaves the line down the screen, read 7 px from its point between its dot and its ring,
  // for the diagonal, read 14 px out, past the ring and clear of the turn handle down the screen.
  const [x, y] = at.onCanvas(0, 0);
  const [down, diagonal]: [[number, number], [number, number]] = [[x, y + 7], [x + 14 * Math.SQRT1_2, y + 14 * Math.SQRT1_2]];
  await expect.poll(async () => [await pixel(page, down), await pixel(page, diagonal)]).toEqual([SPAWN, GROUND]);
  await facing.fill("45");
  await facing.press("Enter");
  await expect.poll(() => pixel(page, down)).not.toEqual(SPAWN);
  await expect.poll(() => pixel(page, diagonal)).not.toEqual(GROUND);
  // Snap off (G): the turn handle aims to the degree; Alt held, to 15 degrees; each expected facing read from the pixel
  // let go (TE-E3B-3). The focus leaves the facing box first, which keeps it after Enter, so G is the page's.
  const label = page.locator(".plan-label");
  const whole = (wx: number, wz: number): [number, number] => [Math.round(at.onPage(wx, wz)[0]), Math.round(at.onPage(wx, wz)[1])];
  const aimed = ([px, py]: [number, number], step: number): number => snapFacing(facingOf(...toWorld(at.view, px - at.canvas.x, py - at.canvas.y)), step);
  const tipOf = (degrees: number): [number, number] => [at.onPage(0, 0)[0] + 16 * Math.sin((degrees * Math.PI) / 180), at.onPage(0, 0)[1] + 16 * Math.cos((degrees * Math.PI) / 180)];
  await facing.blur();
  await page.keyboard.press("g");
  const [fineAt, fine] = [whole(3, 1), aimed(whole(3, 1), 1)];
  expect(fine % 15).not.toBe(0);
  await page.mouse.move(...tipOf(45));
  await page.mouse.down();
  await page.mouse.move(...fineAt, { steps: 6 });
  await expect(label).toHaveText(`facing ${fine}°`);
  await page.mouse.up();
  await expect(facing).toHaveValue(String(fine));
  const [coarseAt, coarse] = [whole(1, 3), aimed(whole(1, 3), 15)];
  expect(aimed(coarseAt, 1) % 15).not.toBe(0);
  await page.keyboard.down("Alt");
  await page.mouse.move(...tipOf(fine));
  await page.mouse.down();
  await page.mouse.move(...coarseAt, { steps: 6 });
  await expect(label).toHaveText(`facing ${coarse}°`);
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await expect(facing).toHaveValue(String(coarse));
  await page.keyboard.press("g");
  // The selected box's corner handle wins over spawn_1's dot under it (TE-E3B-1).
  await page.keyboard.press("b");
  await drag(page, at.onPage(0, 0), at.onPage(4, 4));
  await page.keyboard.press("v");
  await drag(page, at.onPage(0, 0), at.onPage(-1, -1));
  await expect(title).toHaveText("Box box_1");
  expect(await numbers(page)).toEqual(["-1", "-1", "5", "5", "3", "0"]);
  expect(errors).toEqual([]);
});

test("the metrics gym (E4): Gym asks nothing over the scene unchanged; the line names its four heights; a piece clicked shows its top; the game takes it; after an edit Gym asks first", async ({ context }) => {
  needsBuild();
  const { page, errors } = await toolPage(context);
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  // The words are made from the build's own table, read as the page reads it.
  const files = readBundle(readFileSync(path.join(needsBuild(), "content.json")));
  const table = files.ok ? tableOf(files.value) : files;
  if (!table.ok) throw new Error(table.problem);
  const [status, title] = [page.locator("#status"), page.locator(".inspector-title")];
  await page.getByRole("button", { name: "Gym", exact: true }).click();
  await expect(status).toHaveText(gymWords(table.value));
  expect(asked).toEqual([]);
  // gym_step_past (x -12 to -9, z -3 to 0) clicked: its top is 0.56 m on today's table, the step just past his 0.55.
  const at = await framed(page);
  await page.mouse.click(...at.onPage(-10.5, -1.5));
  await expect(title).toHaveText("Box gym_step_past");
  expect(await numbers(page)).toEqual(["-12", "-3", "3", "3", "0.56", "0"]);
  await page.getByRole("button", { name: "Check in game", exact: true }).click();
  await expect(status).toHaveText(TAKEN, { timeout: 30_000 });
  // An edit, then Gym: it asks first, and a no keeps the level and its edit.
  await field(page, "height").fill("1");
  await field(page, "height").press("Enter");
  await page.getByRole("button", { name: "Gym", exact: true }).click();
  await expect.poll(() => asked).toEqual([NOT_SAVED]);
  await expect(title).toHaveText("Box gym_step_past");
  expect(await field(page, "height").inputValue()).toBe("1");
  expect(errors).toEqual([]);
});

test("the shooting range (E5): Range asks nothing over the scene unchanged; the line names its parts; its highest shelf clicked shows its numbers; the game takes it; after an edit Range asks first", async ({ context }) => {
  needsBuild();
  const { page, errors } = await toolPage(context);
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  const [status, title] = [page.locator("#status"), page.locator(".inspector-title")];
  await page.getByRole("button", { name: "Range", exact: true }).click();
  await expect(status).toHaveText(RANGE_WORDS);
  expect(asked).toEqual([]);
  // range_ledge_4_5m (x -10 to -8.8, z 24.75 to 27.75, 4.2 m to 4.5 m up, open underneath) clicked near its +x, -z corner,
  // clear of the target that stands at its middle (a spawn is picked before a shape).
  const at = await framed(page, RANGE_BOUNDS);
  await page.mouse.click(...at.onPage(-9, 25));
  await expect(title).toHaveText("Box range_ledge_4_5m");
  expect(await numbers(page)).toEqual(["-10", "24.75", "1.2", "3", "0.3", "4.2"]);
  await page.getByRole("button", { name: "Check in game", exact: true }).click();
  await expect(status).toHaveText(TAKEN, { timeout: 30_000 });
  // An edit, then Range: it asks first, and a no keeps the level and its edit.
  await field(page, "height").fill("0.5");
  await field(page, "height").press("Enter");
  await page.getByRole("button", { name: "Range", exact: true }).click();
  await expect.poll(() => asked).toEqual([NOT_SAVED]);
  await expect(title).toHaveText("Box range_ledge_4_5m");
  expect(await field(page, "height").inputValue()).toBe("0.5");
  expect(errors).toEqual([]);
});

test("the test pawn (E4): P shows it in both views, his sizes in the line; carried onto the yard's step it stands at 0.55 m, the label saying so; undo leaves it; New holds it in; drags alone leave a level saved, and Gym stands it on its ledge; the bar's Pawn hides it from both views, P shows it again where it was; it stands again after every change under it; over a spawn it is carried alone, and a selected spawn's turn handle wins over it", async ({ context }) => {
  needsBuild();
  const { page, errors } = await toolPage(context);
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  const files = readBundle(readFileSync(path.join(needsBuild(), "content.json")));
  const table = files.ok ? tableOf(files.value) : files;
  if (!table.ok) throw new Error(table.problem);
  const [status, label, title, button] = [page.locator("#status"), page.locator(".plan-label"), page.locator(".inspector-title"), page.getByRole("button", { name: "Pawn", exact: true })];
  // Whole pixels of a view, and the world points the plan view reads at them, as the spawn cases work them out.
  const whole = (view: Placed, x: number, z: number): [number, number] => [Math.round(view.onPage(x, z)[0]), Math.round(view.onPage(x, z)[1])];
  const carried = (view: Placed, start: readonly [number, number], to: readonly [number, number]): [number, number] => {
    const [a, b] = [whole(view, ...start), whole(view, ...to)].map(([px, py]) => toWorld(view.view, px - view.canvas.x, py - view.canvas.y));
    return [snap(start[0] + ((b?.[0] ?? 0) - (a?.[0] ?? 0)), 0.5), snap(start[1] + ((b?.[1] ?? 0) - (a?.[1] ?? 0)), 0.5)];
  };
  const carry = (view: Placed, start: readonly [number, number], to: readonly [number, number]) => drag(page, whole(view, ...start), whole(view, ...to));
  // P: at the plan view's centre, the scene's bounds' middle (24, 0), on bare ground, its dot in amber; Pawn pressed.
  const at = await framed(page, SCENE_BOUNDS);
  await page.keyboard.press("p");
  await expect(status).toHaveText(pawnWords(table.value));
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => standing(page)).toEqual([24, 0, 0]);
  await expect.poll(() => pixel(page, at.onCanvas(24, 0))).toEqual(PAWN);
  // Carried onto yard_step_055 (x 30 to 32, z -10 to -8, top 0.55): the label says where before the release.
  const [x1, z1] = carried(at, [24, 0], [31, -9]);
  await page.mouse.move(...whole(at, 24, 0));
  await page.mouse.down();
  await page.mouse.move(...whole(at, 31, -9), { steps: 6 });
  await expect(label).toHaveText(pawnLabel([x1, 0.55, z1]));
  await page.mouse.up();
  await expect.poll(() => standing(page)).toEqual([x1, 0.55, z1]);
  // yard_ledge_310 moved 2 m along x, the pawn carried onto yard_step_056 (top 0.56), then Ctrl+Z: the box goes back, the pawn stays.
  await drag(page, whole(at, 41.5, -2.5), whole(at, 43.5, -2.5));
  await expect(title).toHaveText("Box yard_ledge_310");
  expect(await field(page, "x").inputValue()).toBe("42");
  const [x2, z2] = carried(at, [x1, z1], [35, -9]);
  await carry(at, [x1, z1], [35, -9]);
  await expect.poll(() => standing(page)).toEqual([x2, 0.56, z2]);
  await page.keyboard.press("Control+z");
  await expect(field(page, "x")).toHaveValue("40");
  expect(await standing(page)).toEqual([x2, 0.56, z2]);
  // New asks nothing (the edit is undone) and holds the pawn inside its bounds, at x 30, on its ground.
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(status).toHaveText(NEW_OPEN);
  await expect.poll(() => standing(page)).toEqual([30, 0, z2]);
  // Carried on the new level to where the gym's ledge at his reach will stand (x 2 to 5, z -3 to 0): Gym asks nothing,
  // pawn drags being no change, and stands it on that ledge, 3.071 m on today's table (case G's pieces).
  const fresh = await framed(page);
  const [x3, z3] = carried(fresh, [30, z2], [3.5, -1.5]);
  await carry(fresh, [30, z2], [3.5, -1.5]);
  await expect.poll(() => standing(page)).toEqual([x3, 0, z3]);
  await page.getByRole("button", { name: "Gym", exact: true }).click();
  await expect(status).toHaveText(gymWords(table.value));
  await expect.poll(() => standing(page)).toEqual([x3, 3.071, z3]);
  // The bar's Pawn hides it from both views: no amber at its point, and a press there takes the ledge under it (TE-E4-3).
  const gymAt = await framed(page);
  await button.click();
  await expect.poll(() => standing(page)).toBeNull();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => pixel(page, gymAt.onCanvas(x3, z3))).not.toEqual(PAWN);
  await page.mouse.click(...whole(gymAt, x3, z3));
  await expect(title).toHaveText("Box gym_ledge_at");
  // P shows it again where it was; then it stands again after every change under it (TE-E4-1): the ledge typed 2 m
  // high, that undone and redone, the ledge removed and brought back. The focus leaves the height box before the keys.
  await page.keyboard.press("p");
  await expect.poll(() => standing(page)).toEqual([x3, 3.071, z3]);
  await field(page, "height").fill("2");
  await field(page, "height").press("Enter");
  await expect.poll(() => standing(page)).toEqual([x3, 2, z3]);
  await field(page, "height").blur();
  for (const [key, top] of [["Control+z", 3.071], ["Control+y", 2], ["Delete", 0], ["Control+z", 2]] as const) {
    await page.keyboard.press(key);
    await expect.poll(() => standing(page)).toEqual([x3, top, z3]);
  }
  // Carried onto spawn_1's dot at (0, 6), then pressed there and carried on: the pawn moves, the spawn is neither
  // selected nor carried, and no command ran (Redo still holds the removal). Then, with spawn_1 selected, the pawn
  // carried onto its turn handle: a press there turns the spawn and leaves the pawn (TE-E4-2).
  const redo = page.getByRole("button", { name: "Redo", exact: true });
  const [x4, z4] = carried(gymAt, [x3, z3], [0, 6]);
  await carry(gymAt, [x3, z3], [0, 6]);
  await expect.poll(() => standing(page)).toEqual([x4, 0, z4]);
  expect([x4, z4]).toEqual([0, 6]);
  const [x5, z5] = carried(gymAt, [x4, z4], [2, 6]);
  await carry(gymAt, [x4, z4], [2, 6]);
  await expect.poll(() => standing(page)).toEqual([x5, 0, z5]);
  await expect(title).toHaveText("The level's bounds");
  await expect(redo).toBeEnabled();
  await page.mouse.click(...whole(gymAt, 0, 6));
  await expect(title).toHaveText("Spawn spawn_1");
  // Facing 180, its arrow runs 16 px up the screen to the turn handle.
  const tip: [number, number] = [Math.round(gymAt.onPage(0, 6)[0]), Math.round(gymAt.onPage(0, 6)[1] - 16)];
  const tipWorld = toWorld(gymAt.view, tip[0] - gymAt.canvas.x, tip[1] - gymAt.canvas.y);
  const [x6, z6] = carried(gymAt, [x5, z5], tipWorld);
  await carry(gymAt, [x5, z5], tipWorld);
  await expect.poll(() => standing(page)).toEqual([x6, 0, z6]);
  expect(Math.hypot(gymAt.onPage(x6, z6)[0] - tip[0], gymAt.onPage(x6, z6)[1] - tip[1])).toBeLessThan(6);
  const turnedTo = whole(gymAt, 3, tipWorld[1]);
  const [tx, tz] = toWorld(gymAt.view, turnedTo[0] - gymAt.canvas.x, turnedTo[1] - gymAt.canvas.y);
  await drag(page, tip, turnedTo);
  await expect(page.locator('.inspector input[name="facing"]')).toHaveValue(String(snapFacing(facingOf(tx, tz - 6), 15)));
  expect(await standing(page)).toEqual([x6, 0, z6]);
  expect(asked).toEqual([]);
  expect(errors).toEqual([]);
});

/** An image made in the page, a PNG or a JPEG at its best quality, `wide` by `high` pixels, its left half red and its right half blue: the bytes a file of his would hold, in a Node Buffer as Playwright's types ask. */
async function madeImage(page: Page, wide: number, high: number, type = "image/png"): Promise<Uint8Array<ArrayBuffer>> {
  const bytes = await page.evaluate(
    async ({ wide, high, type }) => {
      const canvas = new OffscreenCanvas(wide, high);
      const c = canvas.getContext("2d");
      if (c === null) throw new Error("no 2D drawing");
      c.fillStyle = "#ff0000";
      c.fillRect(0, 0, wide / 2, high);
      c.fillStyle = "#0000ff";
      c.fillRect(wide / 2, 0, wide / 2, high);
      return [...new Uint8Array(await (await canvas.convertToBlob({ type, quality: 1 })).arrayBuffer())];
    },
    { wide, high, type },
  );
  return Buffer.from(bytes);
}

/** A file chosen through the helpers' "Choose image", by the browser's own file chooser. */
async function chooseSketch(page: Page, file: { readonly name: string; readonly mimeType: string; readonly buffer: Uint8Array<ArrayBuffer> }): Promise<void> {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Choose image", exact: true }).click();
  await (await chooser).setFiles(file);
}

/** Whether a pixel is `colour` laid half see-through over `under`, each channel within 2 of it for the rounding. */
const halfOver = (seen: readonly number[] | null, under: readonly number[] | null, colour: readonly number[]): boolean =>
  seen !== null && under !== null && colour.every((value, at) => Math.abs((seen[at] ?? 0) - ((under[at] ?? 0) + value) / 2) <= 2);

test("the sketch underlay (E4b): a PNG chosen by the browser's file chooser lies under the grid and the shapes on the scene's grass, fitted into the bounds by its sides, half see-through; nothing else changes; no error under the page's policy", async ({ context }) => {
  const { page, errors } = await toolPage(context);
  // The page runs under the zip's own policy, which loads images from the page's own address alone (serve.mjs): that rule whole.
  expect((await page.request.get("/editor.html")).headers()["content-security-policy"]).toMatch(/(?:^|;)\s*img-src 'self'\s*(?:;|$)/);
  const at = await framed(page, SCENE_BOUNDS);
  // Fitted into the scene's 112 m by 48 m, a 2 by 1 image is 96 m wide and 48 m long, from x -24 to 72: red to x 24, blue
  // after it. Each point lies on grass clear of every shape and spawn and of the 10 m grid lines, the only ones drawn here;
  // but `line`, on the line at x -10 over the sketch's red, and `shape`, on yard_ledge_290's top over its blue.
  const points = { red: at.onCanvas(-15.25, -15.25), blue: at.onCanvas(55.25, -15.25), outside: at.onCanvas(-27.75, -15.25), line: at.onCanvas(-10, -15.25), shape: at.onCanvas(31.75, -2.75) };
  const [red, blue, outside] = [await pixel(page, points.red), await pixel(page, points.blue), await pixel(page, points.outside)];
  const [line, shape] = [await pixel(page, points.line), await pixel(page, points.shape)];
  await chooseSketch(page, { name: "sketch.png", mimeType: "image/png", buffer: await madeImage(page, 64, 32) });
  await expect(page.locator("#status")).toHaveText(sketchIn({ width: 64, height: 32 }));
  await expect.poll(async () => halfOver(await pixel(page, points.red), red, [255, 0, 0])).toBe(true);
  expect(halfOver(await pixel(page, points.blue), blue, [0, 0, 255])).toBe(true);
  expect(await pixel(page, points.outside)).toEqual(outside);
  // The grid's line, white at 0.2, is drawn over the sketch laid on the grass, and the box's top over both (TE-E4B-1).
  const lineNow = await pixel(page, points.line);
  expect(halfOver(lineNow, line, [255, 0, 0])).toBe(false);
  const overSketch = [255, 0, 0].map((value, channel) => 0.8 * (((red?.[channel] ?? 0) + value) / 2) + 51);
  expect(lineNow !== null && overSketch.every((value, channel) => Math.abs((lineNow[channel] ?? 0) - value) <= 3)).toBe(true);
  expect(await pixel(page, points.shape)).toEqual(shape);
  expect(errors).toEqual([]);
});

/** A JPEG's bytes with an EXIF block put in after its start that turns it a quarter clockwise when shown (orientation 6). */
function turned(jpeg: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> {
  // APP1, 34 bytes long: "Exif", two zeros, a big-endian TIFF header, one entry (orientation, 0x0112: one SHORT, 6), no next block.
  const exif = [0xff, 0xe1, 0x00, 0x22, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0];
  return Buffer.concat([jpeg.subarray(0, 2), Buffer.from(exif), jpeg.subarray(2)]);
}

/** Whether a pixel is `colour` to within `by` on each channel: a JPEG's colours are near, not exact. */
const near = (seen: readonly number[] | null, colour: readonly number[], by: number): boolean => seen !== null && colour.every((value, at) => Math.abs((seen[at] ?? 0) - value) <= by);

test("the sketch's file and its rows (E4b): a strip and a JPEG an EXIF block turns, both shrunk to be drawn, come in by their decoded sides; text named a PNG and a PNG of 20,000 by 1 pixels are refused; the file input emptied after each choice; a typed width, Fit and the slider lay it anew; kept across New, Gym and Open, none of which asks; Remove; the level's text and its undo untouched; no error", async ({ context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { page, errors } = await toolPage(context);
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  // The gym's words, made from the build's own table as the page reads it.
  const files = readBundle(readFileSync(path.join(needsBuild(), "content.json")));
  const table = files.ok ? tableOf(files.value) : files;
  if (!table.ok) throw new Error(table.problem);
  const at = await framed(page, SCENE_BOUNDS);
  const [status, fileInput] = [page.locator("#status"), page.locator('input[name="sketch-file"]')];
  const width = page.getByRole("textbox", { name: "sketch width", exact: true });
  const levelText = async (): Promise<string> => {
    await page.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(status).toHaveText(COPIED);
    return page.evaluate(() => navigator.clipboard.readText());
  };
  const text = await levelText();
  // Grass clear of every shape, spawn and drawn grid line. Turned, the stored 64 by 32 shows 32 by 64, fitted 24 m wide from
  // x 12 to 36 and the bounds' whole length: red on its top half (z under 0), blue below. Unturned it would have spanned
  // x -24 to 72, over `unturned` too.
  const points = { red: at.onCanvas(15.25, -15.25), blue: at.onCanvas(15.25, 15.25), upper: at.onCanvas(15.25, -5.25), unturned: at.onCanvas(8.75, -15.25) };
  const ground = { red: await pixel(page, points.red), blue: await pixel(page, points.blue), upper: await pixel(page, points.upper), unturned: await pixel(page, points.unturned) };
  const unchanged = async (...names: (keyof typeof points)[]): Promise<void> => {
    for (const name of names) await expect.poll(() => pixel(page, points[name])).toEqual(ground[name]);
  };

  // Refused by their own bytes, nothing decoded: text named a PNG, and a real PNG over the side's cap that the browser would decode.
  await chooseSketch(page, { name: "notes.png", mimeType: "image/png", buffer: Buffer.from("not an image, only some text") });
  await expect(status).toHaveText(SKETCH_NOT_IMAGE);
  await expect(fileInput).toHaveValue("");
  await chooseSketch(page, { name: "long.png", mimeType: "image/png", buffer: await madeImage(page, 20_000, 1) });
  await expect(status).toHaveText(SKETCH_TOO_LARGE);
  await expect(width).toBeHidden();

  // A strip of 16,384 by 1, drawn from 4,096 by 1, lies by its decoded sides: 112 m wide, its low corner at z -0.003, where the
  // drawn bitmap's would put it at -0.014; Fit lays it by them too (TE-E4B-2).
  const z = page.getByRole("textbox", { name: "sketch z", exact: true });
  await chooseSketch(page, { name: "strip.png", mimeType: "image/png", buffer: await madeImage(page, 16_384, 1) });
  await expect(status).toHaveText(sketchIn({ width: 16_384, height: 1 }));
  await expect(z).toHaveValue("-0.003");
  await page.getByRole("button", { name: "Fit", exact: true }).click();
  await expect(z).toHaveValue("-0.003");

  // The PNG in, then the turned JPEG in its place, shrunk to 2,048 by 4,096 to be drawn: its decoded sides in the line, the
  // PNG's bitmap closed and never drawn again (TE-E4B-5).
  await chooseSketch(page, { name: "sketch.png", mimeType: "image/png", buffer: await madeImage(page, 64, 32) });
  await expect(status).toHaveText(sketchIn({ width: 64, height: 32 }));
  await chooseSketch(page, { name: "photo.jpg", mimeType: "image/jpeg", buffer: turned(await madeImage(page, 4352, 2176, "image/jpeg")) });
  await expect(status).toHaveText(sketchIn({ width: 2176, height: 4352 }));
  await expect(fileInput).toHaveValue("");
  await expect.poll(async () => halfOver(await pixel(page, points.blue), ground.blue, [0, 0, 255])).toBe(true);
  expect(halfOver(await pixel(page, points.red), ground.red, [255, 0, 0])).toBe(true);
  await unchanged("unturned");
  await expect(width).toHaveValue("24");
  expect(errors).toEqual([]);

  // A typed width of 12 m: from z -24 to 0, red to z -12 and blue after it; the ground below the sketch shows again.
  await width.fill("12");
  await width.press("Enter");
  await expect.poll(async () => halfOver(await pixel(page, points.upper), ground.upper, [0, 0, 255])).toBe(true);
  expect(halfOver(await pixel(page, points.red), ground.red, [255, 0, 0])).toBe(true);
  await unchanged("blue");
  // Fit lays it back; the slider at 0 makes it opaque.
  await page.getByRole("button", { name: "Fit", exact: true }).click();
  await expect(width).toHaveValue("24");
  await expect.poll(async () => halfOver(await pixel(page, points.blue), ground.blue, [0, 0, 255])).toBe(true);
  await page.getByLabel("see-through", { exact: true }).fill("0");
  await expect.poll(async () => near(await pixel(page, points.red), [255, 0, 0], 3)).toBe(true);
  expect(await levelText()).toBe(text);

  // Kept where it lies across New, Gym and Open, none of which asks: the sketch is no change of the level (TE-E4B-3).
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(status).toHaveText(NEW_OPEN);
  await expect(width).toHaveValue("24");
  await page.getByRole("button", { name: "Gym", exact: true }).click();
  await expect(status).toHaveText(gymWords(table.value));
  await expect(width).toHaveValue("24");
  await openText(page, text);
  await expect(width).toHaveValue("24");
  await expect.poll(async () => near(await pixel(page, points.red), [255, 0, 0], 3)).toBe(true);

  // Remove: the ground everywhere again, the rows gone; the level's text and its undo never touched.
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(status).toHaveText(SKETCH_REMOVED);
  await unchanged("red", "blue", "upper", "unturned");
  await expect(width).toBeHidden();
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  expect(await levelText()).toBe(text);
  expect(asked).toEqual([]);
  expect(errors).toEqual([]);
});

test("the sketch's rows by the keyboard (E4b): Escape puts the number back, a blur takes it, x and z move the sketch, a width of 0 and a text that is no number are put back in their sentences; no undo step", async ({ context }) => {
  const { page, errors } = await toolPage(context);
  const status = page.locator("#status");
  const row = (name: string) => page.getByRole("textbox", { name: `sketch ${name}`, exact: true });
  const at = await framed(page, SCENE_BOUNDS);
  // Grass clear of every shape, spawn and drawn grid line, as in the cases above.
  const points = { red: at.onCanvas(-15.25, -15.25), blue: at.onCanvas(55.25, -15.25), moved: at.onCanvas(5.25, -15.25), low: at.onCanvas(5.25, -22.25) };
  const ground = { red: await pixel(page, points.red), blue: await pixel(page, points.blue), moved: await pixel(page, points.moved), low: await pixel(page, points.low) };
  await chooseSketch(page, { name: "sketch.png", mimeType: "image/png", buffer: await madeImage(page, 64, 32) });
  await expect(status).toHaveText(sketchIn({ width: 64, height: 32 }));
  await expect.poll(async () => halfOver(await pixel(page, points.blue), ground.blue, [0, 0, 255])).toBe(true);
  // Escape puts the number back and lays nothing, two frames on (TE-E4B-4).
  await row("width").fill("30");
  await row("width").press("Escape");
  await expect(row("width")).toHaveValue("96");
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  expect(halfOver(await pixel(page, points.blue), ground.blue, [0, 0, 255])).toBe(true);
  // A blur (Tab) takes the typed width: 30 m, from x -24 to 6 and z -24 to -9.
  await row("width").fill("30");
  await row("width").press("Tab");
  await expect(row("width")).toHaveValue("30");
  await expect.poll(() => pixel(page, points.blue)).toEqual(ground.blue);
  // x 0: from x 0 to 30, red to x 15.
  await row("x").fill("0");
  await row("x").press("Enter");
  await expect(row("x")).toHaveValue("0");
  await expect.poll(() => pixel(page, points.red)).toEqual(ground.red);
  expect(halfOver(await pixel(page, points.moved), ground.moved, [255, 0, 0])).toBe(true);
  // z -20: from z -20 to -5.
  await row("z").fill("-20");
  await row("z").press("Enter");
  await expect(row("z")).toHaveValue("-20");
  await expect.poll(() => pixel(page, points.low)).toEqual(ground.low);
  expect(halfOver(await pixel(page, points.moved), ground.moved, [255, 0, 0])).toBe(true);
  // Refused, each put back with its sentence: a width of 0, and an x that is no number.
  await row("width").fill("0");
  await row("width").press("Enter");
  await expect(status).toHaveText(SKETCH_WIDTH);
  await expect(row("width")).toHaveValue("30");
  await row("x").fill("abc");
  await row("x").press("Enter");
  await expect(status).toHaveText(NOT_A_NUMBER);
  await expect(row("x")).toHaveValue("0");
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  expect(errors).toEqual([]);
});

/** A white PNG `wide` by `high` pixels with a black line 2 pixels wide down it at each of `columns`: a drawing program's export. */
async function linedImage(page: Page, wide: number, high: number, columns: readonly number[]): Promise<Uint8Array<ArrayBuffer>> {
  const bytes = await page.evaluate(
    async ({ wide, high, columns }) => {
      const canvas = new OffscreenCanvas(wide, high);
      const c = canvas.getContext("2d");
      if (c === null) throw new Error("no 2D drawing");
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, wide, high);
      c.fillStyle = "#000000";
      for (const column of columns) c.fillRect(column - 1, 0, 2, high);
      return [...new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer())];
    },
    { wide, high, columns },
  );
  return Buffer.from(bytes);
}

/** The darkest of the five plan pixels around each point of a row, `y` and each x in CSS pixels: its red, green and blue summed. */
const darkest = (page: Page, y: number, xs: readonly number[]): Promise<number[]> =>
  page.evaluate(
    ({ y, xs }) => {
      const canvas = document.querySelector("canvas.plan");
      if (!(canvas instanceof HTMLCanvasElement)) return [];
      const c = canvas.getContext("2d");
      if (c === null) return [];
      const ratio = canvas.width / canvas.getBoundingClientRect().width;
      return xs.map((x) => {
        const data = c.getImageData(Math.round(x * ratio) - 2, Math.floor(y * ratio), 5, 1).data;
        let least = Number.POSITIVE_INFINITY;
        for (let at = 0; at < 5; at += 1) least = Math.min(least, (data[at * 4] ?? 0) + (data[at * 4 + 1] ?? 0) + (data[at * 4 + 2] ?? 0));
        return least;
      });
    },
    { y, xs },
  );

test("a sketch's thin lines all show at Home (AD-E4B-1): on a new level a 4,096 by 1,024 PNG lies 60 m wide, drawn at about a ninth of its size, and each of its 2 px lines darkens the plan where it lies", async ({ context }) => {
  const { page, errors } = await toolPage(context);
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  const at = await framed(page);
  // Fitted into the new level's 60 m by 60 m, the image lies from x -30 to 30 and z -7.5 to 7.5. Its lines lie every 4 m from
  // x -25.5, its bare paper midway between them, each half a metre from the grid's metre lines; read along z 4.5, clear of the spawn.
  const lines = Array.from({ length: 13 }, (_, index) => -25.5 + 4 * index);
  const paper = lines.slice(1).map((x) => x - 2);
  const y = at.onCanvas(0, 4.5)[1];
  const middle = async (): Promise<number> => {
    const seen = (await darkest(page, y, paper.map((x) => at.onCanvas(x, 4.5)[0]))).sort((a, b) => a - b);
    return seen[Math.floor(seen.length / 2)] ?? 0;
  };
  const plain = await middle();
  await chooseSketch(page, { name: "plan.png", mimeType: "image/png", buffer: await linedImage(page, 4096, 1024, lines.map((x) => Math.round(((x + 30) * 4096) / 60))) });
  await expect(page.locator("#status")).toHaveText(sketchIn({ width: 4096, height: 1024 }));
  // The paper in, half see-through white over the plan's dark ground; then every line at least 15 under it, its three channels
  // summed (measured in Chromium: 39 to 111 with the smoothing set; with the default, 8 of the 13 lines 0 under it).
  await expect.poll(middle).toBeGreaterThan(plain + 150);
  const bare = await middle();
  const onLines = await darkest(page, y, lines.map((x) => at.onCanvas(x, 4.5)[0]));
  expect(onLines.flatMap((value, index) => (value > bare - 15 ? [`x ${lines[index]} m: ${bare - value} under the paper`] : []))).toEqual([]);
  expect(errors).toEqual([]);
});

/** Counts the page's animation-frame callbacks, by the stack line that asked for each, before its scripts run (pa-e2b-idle.mjs's way). */
function countFrames(): void {
  const kept = window as unknown as { __framesRun: number; __framesBy: Record<string, number> };
  [kept.__framesRun, kept.__framesBy] = [0, {}];
  const ask = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback: FrameRequestCallback): number => {
    const by = (new Error().stack ?? "").split("\n")[2]?.trim() ?? "?";
    return ask((time) => {
      kept.__framesRun += 1;
      kept.__framesBy[by] = (kept.__framesBy[by] ?? 0) + 1;
      callback(time);
    });
  };
}

test("a quiet page runs no frame (PA-E2B-1), no play tab open: none in a second once settled; a click draws both views, the 3D outline counted once and its colour shown; then none again", async ({ context }) => {
  needsBuild();
  await context.addInitScript(countFrames);
  const { page, errors } = await toolPage(context);
  type Seen = { readonly everyDrew: number; readonly drawCalls: number; readonly run: number; readonly by: Readonly<Record<string, number>> };
  const seen = (): Promise<Seen> =>
    page.evaluate(() => {
      const kept = window as unknown as { readonly __framesRun: number; readonly __framesBy: Record<string, number>; readonly __shambleViews: { read(): { everyDrew: number; render: { drawCalls: number } } } };
      const read = kept.__shambleViews.read();
      return { everyDrew: read.everyDrew, drawCalls: read.render.drawCalls, run: kept.__framesRun, by: { ...kept.__framesBy } };
    });
  // Settled: both views drew since `drew` (read by evaluate and a timer, never by a frame), then no callback across two
  // reads 250 ms apart; at most about 3 s, then on, so a page that never goes quiet fails at its count, not a timeout.
  const settled = async (drew: number): Promise<Seen> => {
    for (let tries = 0; tries < 50 && (await seen()).everyDrew <= drew; tries += 1) await page.waitForTimeout(100);
    let last = await seen();
    for (let tries = 0; tries < 12; tries += 1) {
      await page.waitForTimeout(250);
      const now = await seen();
      if (now.run === last.run) return now;
      last = now;
    }
    return last;
  };
  // A second with nothing touched: the callbacks that ran in it, with the lines that asked for them.
  const quiet = async (): Promise<{ readonly run: number; readonly by: [string, number][] }> => {
    const before = await seen();
    await page.waitForTimeout(1_000);
    const after = await seen();
    return { run: after.run - before.run, by: Object.entries(after.by).flatMap(([line, n]): [string, number][] => (n > (before.by[line] ?? 0) ? [[line, n - (before.by[line] ?? 0)]] : [])) };
  };
  // The 3D view's pixels in the outline's blue (scene3d.ts, SELECTED: its lines blended at their edges, so any pixel with
  // blue 60 above red, which no grey of the scene and not its background has), from a screenshot the page decodes.
  const outlined = async (): Promise<number> => {
    const shot = await page.getByLabel("3D view", { exact: true }).screenshot();
    return page.evaluate(async (bytes) => {
      const image = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: "image/png" }));
      const c = new OffscreenCanvas(image.width, image.height).getContext("2d");
      c?.drawImage(image, 0, 0);
      const data = c?.getImageData(0, 0, image.width, image.height).data ?? new Uint8ClampedArray();
      let count = 0;
      for (let at = 0; at < data.length; at += 4) if ((data[at + 2] ?? 0) - (data[at] ?? 0) > 60) count += 1;
      return count;
    }, [...shot]);
  };
  const at = await framed(page, SCENE_BOUNDS);
  const first = await settled(0);
  expect(await quiet()).toEqual({ run: 0, by: [] });
  expect(await outlined()).toBe(0);
  // A click on a roof selects it: both views draw once more, the 3D view with one draw call more than before (its outline,
  // hidden with nothing selected), so a render after a stop counts afresh; then the page is quiet again.
  await page.mouse.click(...at.onPage(-9, -7));
  await expect(page.locator(".inspector-title")).toHaveText("Ramp street_house_a_roof_north");
  const second = await settled(first.everyDrew);
  expect(second.drawCalls).toBe(first.drawCalls + 1);
  expect(await quiet()).toEqual({ run: 0, by: [] });
  expect(await outlined()).toBeGreaterThan(50);
  expect(errors).toEqual([]);
});

/** Counts the plan view's fills before the page's scripts run: every draw of it fills its background first (plan.ts, `#draw`). */
function countPlanFills(): void {
  const kept = window as unknown as { __planFills: number };
  kept.__planFills = 0;
  const fill = CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect = function (this: CanvasRenderingContext2D, x: number, y: number, wide: number, high: number): void {
    if (this.canvas.classList.contains("plan")) kept.__planFills += 1;
    fill.call(this, x, y, wide, high);
  };
}

test("the plan view's pixels hang only on what it shows: the same after three draws with nothing changed, and after the window goes 20 px lower and back", async ({ context }) => {
  needsBuild();
  await context.addInitScript(countPlanFills);
  const { page, errors } = await toolPage(context);
  const plan = page.locator("canvas.plan");
  const fills = (): Promise<number> => page.evaluate(() => (window as unknown as { readonly __planFills: number }).__planFills);
  const high = (): Promise<number> => plan.evaluate((canvas: HTMLCanvasElement) => canvas.height);
  // The plan view drew since `before` fills: read by evaluate and a timer, never by a frame, at most about 3 s.
  const drew = async (before: number): Promise<void> => {
    for (let tries = 0; tries < 30 && (await fills()) <= before; tries += 1) await page.waitForTimeout(100);
    expect(await fills(), "the plan view drew").toBeGreaterThan(before);
  };
  // Its size and a hash of every byte of its pixels, after two frames.
  const hash = (): Promise<string> =>
    plan.evaluate(async (canvas: HTMLCanvasElement) => {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      let hash = 2_166_136_261;
      for (const byte of canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height).data ?? []) hash = Math.imul(hash ^ byte, 16_777_619) >>> 0;
      return `${canvas.width} by ${canvas.height}: ${hash.toString(16)}`;
    });
  await drew(0);
  const hashes = [await hash()];
  // Select chosen again draws the plan view again, all it shows as it was (tool.ts, `showBar`).
  for (let draw = 0; draw < 3; draw += 1) {
    const before = await fills();
    await page.getByRole("button", { name: "Select", exact: true }).click();
    await drew(before);
    hashes.push(await hash());
  }
  // The window 20 px lower and back: the canvas sized afresh twice, each size first drawn on a reset canvas.
  const tall = await high();
  let before = await fills();
  await page.setViewportSize({ width: 1280, height: 700 });
  await expect.poll(high).toBe(tall - 20);
  await drew(before);
  before = await fills();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect.poll(high).toBe(tall);
  await drew(before);
  hashes.push(await hash());
  expect(new Set(hashes).size, hashes.join(", ")).toBe(1);
  expect(errors).toEqual([]);
});

/** The measure routes (main.ts, measure.ts), each with its level and the frames its measure draws (plan-e2b section 2). */
const ROUTES = [["#measure", MEASURE.caps, 60], ["#measure-2048", MEASURE.over, 30]] as const;
for (const [route, mix, frames] of ROUTES) {
  test(`${route}: a box dragged in the plan view, the plan view panned and the 3D view orbited, ${frames} frames; the corner's numbers, at most 20 draw calls`, async ({ page }) => {
    needsBuild();
    await page.goto(`/editor.html${route}`);
    await expect(page.locator("#status")).toHaveText(OPENED);
    const at = await framed(page, measureLevel(mix).bounds);
    const views = (): Promise<{ readonly everyDrew: number; readonly times: number; readonly render: { readonly drawCalls: number } }> =>
      page.evaluate(() => (window as unknown as { readonly __shambleViews: { read(): { everyDrew: number; times: number; render: { drawCalls: number } } } }).__shambleViews.read());
    const start = (await views()).everyDrew;
    // Its first box, in the cell at (0, 0), dragged 6 m to bare ground; the middle button pans; a left drag orbits.
    await drag(page, at.onPage(1, 1), at.onPage(1, -5));
    const [pane, from] = [await page.getByLabel("3D view", { exact: true }).boundingBox(), at.onPage(90, 20)];
    if (pane === null) throw new Error("the 3D view is not laid out");
    await page.mouse.move(...from);
    await page.mouse.down({ button: "middle" });
    await page.mouse.move(from[0] + 60, from[1] + 40, { steps: 10 });
    await page.mouse.up({ button: "middle" });
    await drag(page, [pane.x + pane.width / 2, pane.y + pane.height / 2], [pane.x + pane.width / 2 + 140, pane.y + pane.height / 2 - 50]);
    await expect.poll(async () => (await views()).everyDrew - start, { timeout: 30_000 }).toBeGreaterThanOrEqual(frames);
    // The corner's line written after those frames (it writes at most every 250 ms).
    await page.waitForTimeout(300);
    const [line, read] = [await page.locator(".readout").textContent(), await views()];
    console.log(`${route}: ${read.everyDrew - start} frames since the first action; the corner reads "${line}"; three's draw calls ${read.render.drawCalls}`);
    expect(read.render.drawCalls).toBeLessThanOrEqual(20);
    expect(Number(/ · (\d+) draws · /.exec(line ?? "")?.[1])).toBeLessThanOrEqual(20);
    // [TE-E3-1] Past LEAST_TIMES frames its two times are numbers: a delayed write on another clock leaves dashes.
    await expect(page.locator(".readout")).toHaveText(/^p50 \d+\.\d ms · p95 \d+\.\d ms · /);
  });
}
