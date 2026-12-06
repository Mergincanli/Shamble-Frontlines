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
// (plan-math.ts), the view framed by Home.
import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { COPIED, NEW_OPEN, OPENED, SCENE_OPEN } from "../../../editor/src/page/files.ts";
import { frame, OUTSIDE, panBy, smallOnScreen, toScreen, type ViewTransform, zoomAbout } from "../../../editor/src/view/plan-math.ts";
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

/** The plan view framed by Home, as the plan view frames the new level's bounds. */
async function framed(page: Page): Promise<Placed> {
  await page.keyboard.press("Home");
  const canvas = await page.getByLabel("Plan view", { exact: true }).boundingBox();
  if (canvas === null) throw new Error("the plan view is not laid out");
  return placed(canvas, frame(NEW_BOUNDS, canvas.width, canvas.height));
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

  // Select (V), and the box dragged from its middle by (2, 3): its corner at (-2, -1), its size kept, its old place empty.
  await page.keyboard.press("v");
  await page.mouse.move(...at.onPage(0, -1));
  await page.mouse.down();
  await page.mouse.move(...at.onPage(2, 2), { steps: 8 });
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
  await page.mouse.click(...at.onPage(0, -1));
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
  await drag(page, at.onPage(0, -1), at.onPage(2, 2));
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
