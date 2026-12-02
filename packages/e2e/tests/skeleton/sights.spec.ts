// The sights in Chromium (change-set 4d, "the sights"; his ROWS-6-7): the right mouse button held after a press on
// the picture is the aim. The press goes to the local server as any key does and comes back in the block: the key
// diagram's seventh box lights from the echo, the page's count of presses grows by one, and he walks at the aimed
// speed (the movement table's `ads_speed_multiplier` of his walk). The aim ends with the button's release, with a
// window that loses the focus, and with any pointer event that no longer names the button: a release the page never
// saw (a menu of the browser's own took it) is made good by the next move. That last case is driven with events
// made here, since a test cannot open a browser's own menu; what Firefox does with Shift and the right button is not
// probed by any test.
import { expect, type Locator, type Page, test } from "@playwright/test";
import { builtText, needsBuild, report, running, type Soldier, soldier, ticks, watch } from "./report.ts";

test.beforeAll(() => void needsBuild());
// A small picture, as the turn's spec has it: the software renderer draws it several times as fast.
test.use({ viewport: { width: 640, height: 400 } });

/** The aim's place among the buttons: the key diagram's seventh box. */
const AIM = 6;
/** The movement file's numbers, from the bundle the page was built with. */
const movement = (): Record<string, number> => JSON.parse(builtText("movement/soldier.json")) as Record<string, number>;
const box = (page: Page): Locator => page.locator("#key-diagram span").nth(AIM);

/**
 * Opens the page with every tick's soldier kept, and puts the cursor on the picture, below the readout (in a window
 * this small the readout lies over the picture's middle). The test says so by name if the page ever puts something
 * else there. He stands before anything is pressed.
 */
async function open(page: Page): Promise<{ at: { x: number; y: number }; walk: number; aimed: number }> {
  const table = movement();
  const walk = table["walk_speed_m_per_s"] ?? Number.NaN;
  const aimed = walk * (table["ads_speed_multiplier"] ?? Number.NaN);
  expect(aimed).toBeGreaterThan(0);
  expect(aimed).toBeLessThan(walk - 1);
  await watch(page);
  await page.goto("/");
  await running(page, 30);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  const at = { x: size.width / 2, y: size.height - 80 };
  await page.mouse.move(at.x, at.y);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
  await expect(page.locator("#key-diagram span")).toHaveText(["W", "A", "S", "D", "Space", "Shift", "RMB"]);
  await soldier(page, (own) => own.speed === 0 && own.grounded && !own.aiming, "the soldier stands, not aiming");
  await expect(box(page)).not.toHaveClass("lit");
  return { at, walk, aimed };
}

/** Waits until he walks in the sights, at the aimed speed to a hundredth of a metre a second. */
const walksAimed = (page: Page, aimed: number, what: string): Promise<Soldier> => soldier(page, (own) => own.aiming && Math.abs(own.speed - aimed) < 0.01, what);
/** Waits until he walks at his full walking speed again, out of the sights. */
const walksFull = (page: Page, walk: number, what: string): Promise<Soldier> => soldier(page, (own) => !own.aiming && own.speed > walk - 0.01, what);

/** The fastest he went from tick `from` on, of the ticks the page kept. */
async function fastestSince(page: Page, from: number): Promise<number> {
  const kept = await ticks(page, from);
  expect(kept.length).toBeGreaterThan(10);
  return Math.max(...kept.map((sample) => sample.speed));
}

/**
 * A pointer's move over the picture, made here: no button changed (`button` -1, as a browser's own plain move has
 * it), and `buttons` are the ones it says are held. It reaches the canvas and then the window, as a real one does.
 */
const move = (page: Page, at: { x: number; y: number }, buttons: number): Promise<void> =>
  page.evaluate(
    ([x, y, held]) => {
      const canvas = document.getElementById("view");
      if (canvas === null) throw new Error("the page has no canvas");
      canvas.dispatchEvent(new PointerEvent("pointermove", { pointerId: 1, pointerType: "mouse", button: -1, buttons: held ?? 0, clientX: x ?? 0, clientY: y ?? 0, bubbles: true, cancelable: true }));
    },
    [at.x, at.y, buttons],
  );

/** The keys have been quiet long enough for the last echo to be back: the page then says how many presses were lost. */
const settled = (page: Page): Promise<unknown> =>
  page.waitForFunction(() => (window as unknown as { __shambleReport(): { presses: { lost: number | null } } }).__shambleReport().presses.lost !== null);

test("the right button pressed on the picture is the aim: its box lights from the echo, one press is counted, and he walks at the aimed speed", async ({ page }) => {
  const { at, walk, aimed } = await open(page);
  // The browser's own menu stays off the picture: the page cancels it.
  const menuCancelled = await page.evaluate(() => {
    const event = new MouseEvent("contextmenu", { button: 2, bubbles: true, cancelable: true });
    document.getElementById("view")?.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(menuCancelled).toBe(true);
  const before = await report(page);
  // The press, on the picture: the box lights from the server's echo and stays lit, he is in the sights, and the
  // page counts one press, which the echo brings back.
  await page.mouse.down({ button: "right" });
  await expect(box(page)).toHaveClass("lit");
  const inSights = await soldier(page, (own) => own.aiming, "the block says he aims");
  expect(inSights.speed).toBe(0);
  await page.waitForTimeout(300);
  await expect(box(page)).toHaveClass("lit");
  const held = await report(page);
  expect([held.presses.made - before.presses.made, held.presses.echoed - before.presses.echoed]).toEqual([1, 1]);
  expect(held.releases.made - before.releases.made).toBe(0);
  // D held with the aim: he walks at the aimed speed and never faster, tick by tick.
  const from = held.tick;
  await page.keyboard.down("KeyD");
  await walksAimed(page, aimed, "D walks him at the aimed speed while the right button is held");
  await page.waitForTimeout(700);
  await walksAimed(page, aimed, "he keeps the aimed speed");
  const fastest = await fastestSince(page, from);
  expect(fastest).toBeLessThan(aimed + 0.001);
  expect(fastest).toBeGreaterThan(aimed - 0.01);
  // The release: the box goes dark, he is out of the sights, and with D still held he walks at his full speed.
  await page.mouse.up({ button: "right" });
  await expect(box(page)).not.toHaveClass("lit");
  await walksFull(page, walk, "after the release he walks at his full speed");
  await page.keyboard.up("KeyD");
  await settled(page);
  const end = await report(page);
  // Two presses and two releases in all (the right button and D), each back exactly once.
  expect([end.presses.made - before.presses.made, end.presses.echoed - before.presses.echoed, end.presses.lost, end.presses.doubled]).toEqual([2, 2, 0, 0]);
  expect([end.releases.made - before.releases.made, end.releases.echoed - before.releases.echoed, end.releases.doubled]).toEqual([2, 2, 0]);
  expect([end.errors, end.messages.refused, end.olderPosts, end.wrongKeys]).toEqual([0, 0, 0, 0]);
  console.log(`the sights: aimed at ${at.x}, ${at.y}; the fastest aimed tick ${fastest.toFixed(4)} m/s of a walk of ${walk} (${(fastest / walk).toFixed(4)}; the table's aimed speed ${aimed.toFixed(4)})`);
});

test("a window that loses the focus lets the aim go, though the button is still down", async ({ page }) => {
  const { at, walk, aimed } = await open(page);
  const before = await report(page);
  await page.mouse.down({ button: "right" });
  await expect(box(page)).toHaveClass("lit");
  await page.keyboard.down("KeyD");
  await walksAimed(page, aimed, "D walks him at the aimed speed while the right button is held");
  // The window loses the focus with the button and the key still down: no release will come, and the page lets
  // both go. The box goes dark, he leaves the sights and slows to a stop.
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(box(page)).not.toHaveClass("lit");
  await soldier(page, (own) => !own.aiming && own.speed === 0, "after the blur he is out of the sights and stands");
  expect((await report(page)).releases.made - before.releases.made).toBe(2);
  // The mouse travels on, the button still held as far as the browser knows: a held button that did not go down on
  // the picture is no aim. D pressed again walks him at his full speed.
  await page.mouse.move(at.x + 40, at.y, { steps: 4 });
  await page.keyboard.up("KeyD");
  await page.keyboard.down("KeyD");
  await walksFull(page, walk, "D after the blur walks him at his full speed: the aim is gone");
  await expect(box(page)).not.toHaveClass("lit");
  // A new press aims again: the blur ended one aim, not the button's use.
  await page.mouse.up({ button: "right" });
  await page.mouse.down({ button: "right" });
  await expect(box(page)).toHaveClass("lit");
  await walksAimed(page, aimed, "a new press after the blur is the aim again");
  await page.mouse.up({ button: "right" });
  await page.keyboard.up("KeyD");
  await expect(box(page)).not.toHaveClass("lit");
  await settled(page);
  const end = await report(page);
  // The right button twice and D twice, each press and each release back exactly once.
  expect([end.presses.made - before.presses.made, end.presses.echoed - before.presses.echoed, end.presses.lost, end.presses.doubled]).toEqual([4, 4, 0, 0]);
  expect([end.releases.made - before.releases.made, end.releases.echoed - before.releases.echoed, end.releases.doubled]).toEqual([4, 4, 0]);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
});

test("a release the page never sees: a move that no longer names the button lets the aim go, and a move that names it keeps it", async ({ page }) => {
  const { at, walk, aimed } = await open(page);
  const before = await report(page);
  // A real right press on the picture, and no release from here on: as when a menu of the browser's own takes it.
  await page.mouse.down({ button: "right" });
  await expect(box(page)).toHaveClass("lit");
  await page.keyboard.down("KeyD");
  await walksAimed(page, aimed, "D walks him at the aimed speed while the right button is held");
  // The control. The browser's own moves with the button held name it, and so does a move made here that names it:
  // the aim stays, the box stays lit, and nothing is let go.
  await page.mouse.move(at.x + 30, at.y, { steps: 3 });
  await move(page, at, 2);
  await page.waitForTimeout(500);
  await expect(box(page)).toHaveClass("lit");
  const kept = await walksAimed(page, aimed, "a move that names the button keeps the aim");
  expect(kept.aiming).toBe(true);
  const stillHeld = await report(page);
  expect(stillHeld.releases.made - before.releases.made).toBe(0);
  // The same move, naming no button: the aim is let go. The box goes dark, and with D still held he walks at his
  // full speed again. One release is counted, and a second such move counts no other.
  await move(page, at, 0);
  await expect(box(page)).not.toHaveClass("lit");
  await walksFull(page, walk, "after a move that names no button he walks at his full speed");
  await move(page, at, 0);
  await page.waitForTimeout(300);
  expect((await report(page)).releases.made - before.releases.made).toBe(1);
  // The browser's own moves still name the button it believes held: a held button that did not go down on the
  // picture again is no aim.
  await page.mouse.move(at.x, at.y, { steps: 3 });
  await page.waitForTimeout(300);
  await expect(box(page)).not.toHaveClass("lit");
  await walksFull(page, walk, "the browser's moves with the button still down do not aim again");
  // The real release arrives at last and changes nothing more.
  await page.mouse.up({ button: "right" });
  await page.keyboard.up("KeyD");
  await settled(page);
  const end = await report(page);
  expect([end.presses.made - before.presses.made, end.presses.echoed - before.presses.echoed, end.presses.lost, end.presses.doubled]).toEqual([2, 2, 0, 0]);
  expect([end.releases.made - before.releases.made, end.releases.echoed - before.releases.echoed, end.releases.doubled]).toEqual([2, 2, 0]);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
});
