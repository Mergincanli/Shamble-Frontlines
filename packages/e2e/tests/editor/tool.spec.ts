// The level tool's plan view in a built development page (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The plan
// view"), served as page.spec.ts serves it. On a new level, Box and a mouse drag draw a box between snapped corners,
// the label beside the cursor giving its size while the mouse works; the new box stands selected in the inspector with
// its numbers, and the canvas fills it with the game's grey. Select drags it to a new place, its corner snapped and its
// size kept, and its old place is empty; a typed width is one more step; undo and redo take each back and give it
// again; and Escape drops a drag, so its release makes nothing: the next undo takes back the width, and two more take
// back the move and the box itself. The world points are found as the plan view finds them (plan-math.ts), the view
// framed by Home.
import { expect, type Page, test } from "@playwright/test";
import { NEW_OPEN, SCENE_OPEN } from "../../../editor/src/page/files.ts";
import { frame, toScreen } from "../../../editor/src/view/plan-math.ts";
import { needsBuild } from "../skeleton/report.ts";

/** The inspector's fields, in their order. */
const FIELDS = ["x", "z", "width", "length", "height", "bottom"] as const;
/** A new level's bounds (files.ts, `newLevelText`). */
const NEW_BOUNDS = { min: [-30, 0, -30], max: [30, 20, 30] };
/** The grey of the only shape of a level: its top is the tallest, the lightest grey (scene.ts, `greyOf`, BLOCK_HIGH). */
const ONLY_SHAPE = [0xd8, 0xd8, 0xd8, 255];
/** The plan view's ground inside the bounds, between the grid's lines (view/plan.ts, COLOURS.background). */
const GROUND = [0x2b, 0x2b, 0x2b, 255];

const field = (page: Page, name: (typeof FIELDS)[number]) => page.locator(`.inspector input[name="${name}"]`);
const numbers = (page: Page): Promise<string[]> => Promise.all(FIELDS.map((name) => field(page, name).inputValue()));

/** The plan view framed by Home: a world point of the new level on the page, and on the canvas. */
async function framed(page: Page): Promise<{ readonly onPage: (x: number, z: number) => [number, number]; readonly onCanvas: (x: number, z: number) => [number, number] }> {
  await page.keyboard.press("Home");
  const box = await page.getByLabel("Plan view", { exact: true }).boundingBox();
  if (box === null) throw new Error("the plan view is not laid out");
  const view = frame(NEW_BOUNDS, box.width, box.height);
  return {
    onPage: (x, z) => {
      const [sx, sy] = toScreen(view, x, z);
      return [box.x + sx, box.y + sy];
    },
    onCanvas: (x, z) => toScreen(view, x, z),
  };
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
