// The camera's turn by the middle mouse button, in Chromium (his TURN-NOW (a) of 2026-11-30, built in change-set
// 4c-2; its browser tests were owed until CI's Chromium time allowed them: step 7). A middle press on the picture is
// cancelled, so the browser starts no scrolling of its own with it; a drag with that button held turns the camera,
// and W then walks along the new turn; a preset and the panel's reset take the mouse's turn back; and a window that
// loses the focus lets the button go, as it lets the keys go (3B-BLUR-TEST's other half). The camera's turn is read
// from the page's own report (`cameraYaw`, in radians).
import { expect, type Page, test } from "@playwright/test";
import { builtText, needsBuild, report, running, type Soldier, soldier } from "./report.ts";

test.beforeAll(() => void needsBuild());
// A small picture, as the camera panel's spec has it: the software renderer draws it several times as fast, and the
// turn eases by the frame.
test.use({ viewport: { width: 640, height: 400 } });

/** The camera file's numbers, from the bundle the page was built with. */
const camera = (): Record<string, number> => JSON.parse(builtText("camera/follow.json")) as Record<string, number>;
const radians = (degrees: number): number => (degrees * Math.PI) / 180;
const yawOf = async (page: Page): Promise<number> => (await report(page)).cameraYaw;
/** Waits until the camera's turn has eased to `wanted`, within a hundredth of a radian (about half a degree). */
const turnedTo = (page: Page, wanted: number, what: string): Promise<void> =>
  expect.poll(async () => Math.abs((await yawOf(page)) - wanted), { message: what, timeout: 20_000, intervals: [100] }).toBeLessThan(0.01);

/**
 * Opens the page and puts the cursor on the picture, below the readout (in a window this small the readout lies over
 * the picture's middle), inside the dead zone's width so the view is not pushed sideways. The test says so by name
 * if the page ever puts something else there.
 */
async function open(page: Page): Promise<{ x: number; y: number }> {
  await page.goto("/");
  await running(page, 30);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  const at = { x: size.width / 2, y: size.height - 80 };
  await page.mouse.move(at.x, at.y);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
  return at;
}

/** A drag with the middle button held, `pixels` to the right from where the cursor is (to the left when negative). */
async function drag(page: Page, from: { x: number; y: number }, pixels: number): Promise<void> {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(from.x + pixels, from.y, { steps: 10 });
  await page.mouse.up({ button: "middle" });
}

test("a middle press on the picture comes back cancelled, and a left press does not", async ({ page }) => {
  await open(page);
  // The page's own listeners judge each event: what comes back cancelled is what the browser will not act on.
  const cancelled = await page.evaluate(() => {
    const canvas = document.getElementById("view");
    if (canvas === null) throw new Error("the page has no canvas");
    const send = (event: Event): boolean => {
      canvas.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const mouse = (type: string, button: number, buttons: number): MouseEvent => new MouseEvent(type, { button, buttons, bubbles: true, cancelable: true, clientX: 320, clientY: 320 });
    const pointer = (button: number, buttons: number): PointerEvent => new PointerEvent("pointerdown", { button, buttons, pointerId: 77, bubbles: true, cancelable: true, clientX: 320, clientY: 320 });
    return {
      middleMousedown: send(mouse("mousedown", 1, 4)),
      middlePointerdown: send(pointer(1, 4)),
      auxclick: send(mouse("auxclick", 1, 0)),
      leftMousedown: send(mouse("mousedown", 0, 1)),
      leftPointerdown: send(pointer(0, 1)),
    };
  });
  // The middle button's press, as a mouse event and as a pointer event, and the click that follows it: no scrolling
  // of the browser's own, no paste, no new tab. The left button is fire since the trigger, and its press is not
  // cancelled: a click on the picture still takes the focus back from a text box (the camera panel's spec).
  expect(cancelled).toEqual({ middleMousedown: true, middlePointerdown: true, auxclick: true, leftMousedown: false, leftPointerdown: false });
  expect((await report(page)).errors).toBe(0);
});

test("a middle drag turns the camera by the pixels times the table's turn, and W then walks along the new turn", async ({ page }) => {
  const table = camera();
  const perPixel = table["camera_turn_rad_per_px"] ?? 0;
  const start = radians(table["turn_deg"] ?? 0);
  expect(perPixel).toBeGreaterThan(0);
  const at = await open(page);
  await turnedTo(page, start, "before any drag the camera stands at the table's own turn");
  // The mouse alone turns nothing: 100 pixels to the right and back with no button held.
  await page.mouse.move(at.x + 100, at.y, { steps: 10 });
  await page.mouse.move(at.x, at.y, { steps: 10 });
  await page.waitForTimeout(300);
  await turnedTo(page, start, "the mouse alone turns nothing");
  // A drag of 100 pixels to the right with the middle button held: the camera turns the other way by the table's
  // radians a pixel, as in his sandbox.
  await drag(page, at, 100);
  const turned = start - 100 * perPixel;
  await turnedTo(page, turned, "100 pixels to the right turn the camera by 100 times the table's radians a pixel");
  // Let go, the mouse turns nothing again.
  await page.mouse.move(at.x, at.y, { steps: 10 });
  await page.waitForTimeout(300);
  await turnedTo(page, turned, "after the button is let go the mouse turns nothing");
  // W walks him away from the camera as it stands now: along the new turn, not the table's.
  const rest = await soldier(page, (own) => own.speed === 0 && own.grounded, "the soldier stands");
  const forward: [number, number] = [-Math.sin(turned), -Math.cos(turned)];
  const right: [number, number] = [Math.cos(turned), -Math.sin(turned)];
  const along = (own: Soldier, way: [number, number]): number => (own.x - rest.x) * way[0] + (own.z - rest.z) * way[1];
  await page.keyboard.down("KeyW");
  const walked = await soldier(page, (own) => along(own, forward) > 2, "W walks him 2 m away from the turned camera");
  await page.keyboard.up("KeyW");
  // Two metres along the new turn, and no more than a few centimetres beside it. Along the table's turn those two
  // metres would lie more than a metre to the side (a turn of 0.6 rad apart).
  expect(Math.abs(along(walked, right))).toBeLessThan(0.1);
  const end = await report(page);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
  console.log(`the turn: ${(start - (await yawOf(page))).toFixed(3)} rad for 100 pixels (${perPixel} a pixel); W went ${along(walked, forward).toFixed(2)} m along it and ${Math.abs(along(walked, right)).toFixed(3)} m beside it`);
});

test("a preset and the panel's reset take the mouse's turn back", async ({ page }) => {
  const table = camera();
  const perPixel = table["camera_turn_rad_per_px"] ?? 0;
  const start = radians(table["turn_deg"] ?? 0);
  // A window of the usual size for this one test: the shown panel covers the picture of a small one, and a middle
  // press on the panel turns nothing (the press was not on the picture).
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page);
  await turnedTo(page, start, "before any drag the camera stands at the table's own turn");
  const panel = page.locator("#camera-panel");
  await page.keyboard.press("Backquote");
  await expect(panel).toBeVisible();
  // The drags are made on the picture's left half, below the readout and clear of the panel at the top right; the
  // test says so by name if the page's layout ever puts something else there.
  const at = { x: 500, y: 500 };
  await page.mouse.move(at.x, at.y);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
  // Each button is pressed by the click alone, so the cursor stays on the picture where the drags are made.
  const press = (name: string): Promise<void> => panel.getByRole("button", { name, exact: true }).dispatchEvent("click");
  // The "default" preset holds the file's own numbers: after a drag it stands the camera at the table's turn again.
  await drag(page, at, 100);
  await turnedTo(page, start - 100 * perPixel, "the drag turned the camera");
  await press("default");
  await turnedTo(page, start, 'the "default" preset takes the mouse\'s turn back');
  // Another preset has a turn of its own, and the mouse's turn does not stay on top of it.
  await drag(page, at, -60);
  await turnedTo(page, start + 60 * perPixel, "a drag to the left turns the camera the other way");
  await press("classic");
  const classic = (JSON.parse(builtText("camera/follow.json")) as { presets: ({ id: string } & Record<string, number>)[] }).presets.find((preset) => preset.id === "classic");
  await turnedTo(page, radians(classic?.["turn_deg"] ?? Number.NaN), 'the "classic" preset stands the camera at its own turn');
  // The reset: the file's camera again, the mouse's turn gone with everything else.
  await drag(page, at, 100);
  await press("Reset");
  await turnedTo(page, start, "the reset takes the mouse's turn back");
  expect((await report(page)).errors).toBe(0);
});

test("a window that loses the focus lets the middle button go: the mouse turns nothing afterwards", async ({ page }) => {
  const table = camera();
  const perPixel = table["camera_turn_rad_per_px"] ?? 0;
  const start = radians(table["turn_deg"] ?? 0);
  const at = await open(page);
  await turnedTo(page, start, "before any drag the camera stands at the table's own turn");
  // The button goes down and the mouse travels 50 pixels: the turn is being made.
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(at.x + 50, at.y, { steps: 5 });
  const half = start - 50 * perPixel;
  await turnedTo(page, half, "50 pixels with the button held turn the camera");
  // The window loses the focus with the button still down: no release will come, and the page lets it go.
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  // The mouse travels on, the button still held as far as the browser knows: nothing turns any more.
  await page.mouse.move(at.x + 250, at.y, { steps: 20 });
  await page.waitForTimeout(500);
  await turnedTo(page, half, "after the blur the mouse turns nothing, though the button is still down");
  await page.mouse.up({ button: "middle" });
  // A new press turns again: the blur ended one turn, not the button's use.
  await drag(page, { x: at.x + 250, y: at.y }, -50);
  await turnedTo(page, half + 50 * perPixel, "a new press after the blur turns the camera again");
  expect((await report(page)).errors).toBe(0);
});
