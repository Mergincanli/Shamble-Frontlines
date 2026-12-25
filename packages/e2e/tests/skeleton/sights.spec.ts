// The sights in Chromium (change-set 4d, "the sights"; his ROWS-6-7): the right mouse button held after a press on
// the picture is the aim. The press goes to the local server as any key does and comes back in the block: the key
// diagram's seventh box lights from the echo, the page's count of presses grows by one, and he walks at the aimed
// speed (the movement table's `ads_speed_multiplier` of his walk). The aim ends with the button's release, with a
// window that loses the focus, and with any pointer event that no longer names the button: a release the page never
// saw (a menu of the browser's own took it) is made good by the next move. That last case is driven with events
// made here, since a test cannot open a browser's own menu; what Firefox does with Shift and the right button is not
// probed by any test.
//
// And the sights camera (the camera table's version 3): while he aims, the camera reacts by the table's word, read
// here from the cursor's ray the page posts each frame, which starts at the camera's place and points through the
// cursor. Under "pitch" (classic's) the view tips toward the cursor: the ray turns flatter and its start stays. With
// "off" chosen the same aim moves nothing. Under "pan" (foxhole's) the camera slides toward the cursor: the ray's
// start moves and its direction stays. The file's own camera only lets the cursor push sooner, its resting view being
// flatter than its floor already. Each comes back once he lets go.
//
// And the sights' line and the page's own turn (4d's aim line), read back from what the picture draws (the
// development report's `drawnSegments` and `drawnOwnTurn`): the line is drawn only while he aims, and his figure
// stands at the page's own turn while the server still has him at its own.
import { readFileSync } from "node:fs";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { builtText, drawn, holdRay, needsBuild, postedRay, type Ray, type Report, report, running, type Soldier, soldier, ticks, watch } from "./report.ts";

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
  await expect(page.locator("#key-diagram span")).toHaveText(["W", "A", "S", "D", "Space", "Shift", "RMB", "LMB", "R", "Q"]);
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

const RADIANS = Math.PI / 180;
type Values = Record<string, unknown>;
/** The camera file the page was built with. */
const cameraFile = (): Values => JSON.parse(builtText("camera/follow.json")) as Values;
/** One of the camera file's presets, by its id. */
function presetOf(file: Values, id: string): Values {
  const preset = (file["presets"] as Values[]).find((each) => each["id"] === id);
  if (preset === undefined) throw new Error(`the built camera file has no preset ${id}`);
  return preset;
}
/** A number of the camera file or of a preset, by its name: never a guess. */
function numberOf(values: Values, name: string): number {
  const value = values[name];
  if (typeof value !== "number") throw new Error(`the built camera file has no number ${name}`);
  return value;
}
/** Where the camera's view at rest looks, in degrees below level: from its place to its look point, the cursor pushing nothing. */
function restingView(file: Values, camera: Values): number {
  const ahead = Math.min(numberOf(file, "look_ahead_max_m"), Math.max(numberOf(file, "look_ahead_min_m"), numberOf(file, "look_ahead_base_m")));
  return Math.atan2(numberOf(camera, "height_m") - numberOf(file, "look_height_m"), numberOf(camera, "distance_m") + ahead) / RADIANS;
}

function viewport(page: Page): { width: number; height: number } {
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  return size;
}
/** A place on the picture in CSS pixels, with the cursor's place there as the camera reads it, each from -1 to 1. */
const placeOf = (size: { width: number; height: number }, x: number, y: number) => ({ x, y, cursorX: (2 * x) / size.width - 1, cursorY: 1 - (2 * y) / size.height });

/** The cursor to `at` in one move, so the page sees it nowhere else; the test says so by name if the picture is not there. */
async function cursorAt(page: Page, at: { x: number; y: number }): Promise<void> {
  await page.mouse.move(at.x, at.y);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
}

/** Opens the page with the newest posted ray kept, and the cursor at `at` before he does anything: he stands, not aiming. */
async function openWide(page: Page, at: { x: number; y: number }): Promise<void> {
  await watch(page);
  await page.goto("/");
  await running(page, 30);
  await cursorAt(page, at);
  await soldier(page, (own) => own.speed === 0 && own.grounded && !own.aiming, "the soldier stands, not aiming");
}

/** The camera panel shown, `act` done in it without the mouse, and the panel hidden again; the focus stays the page's. */
async function inPanel(page: Page, act: (panel: Locator) => Promise<void>): Promise<void> {
  const panel = page.locator("#camera-panel");
  await page.keyboard.press("Backquote");
  await expect(panel).toBeVisible();
  await act(panel);
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await page.keyboard.press("Backquote");
  await expect(panel).toBeHidden();
}

/** The ray the page posted last: where it starts (the camera's place), then its direction. */
async function rayNow(page: Page): Promise<Ray> {
  const ray = await postedRay(page);
  if (ray === null) throw new Error("the page has posted no ray");
  return ray;
}
/** How far below level a ray points, in degrees. */
const pitchOf = (ray: Ray): number => Math.atan2(-ray[4], Math.hypot(ray[3], ray[5])) / RADIANS;
/** Whether two rays start at the same place, bit for bit. */
const sameStart = (one: Ray, other: Ray): boolean => one[0] === other[0] && one[1] === other[1] && one[2] === other[2];
/** The camera's right and its forward on the ground (x, z) for its turn `yaw` about him, the report's, as follow.ts has them. */
const axes = (yaw: number) => ({ right: [Math.cos(yaw), -Math.sin(yaw)] as const, forward: [-Math.sin(yaw), -Math.cos(yaw)] as const });
/** How far the ray `to` turned from `from` about the upright, in degrees, toward the camera's right. */
function turned(from: Ray, to: Ray, yaw: number): number {
  const { right, forward } = axes(yaw);
  const heading = (ray: Ray): number => Math.atan2(ray[3] * right[0] + ray[5] * right[1], ray[3] * forward[0] + ray[5] * forward[1]);
  return (heading(to) - heading(from)) / RADIANS;
}
/** How far the ray `to` starts from where `from` starts, along the camera's right and along its forward, in metres. */
function movedBy(from: Ray, to: Ray, yaw: number): { right: number; forward: number } {
  const { right, forward } = axes(yaw);
  const x = to[0] - from[0];
  const z = to[2] - from[2];
  return { right: x * right[0] + z * right[1], forward: x * forward[0] + z * forward[1] };
}
/**
 * The posted ray once the camera rests: two rays posted at least four frames apart start at the same place, bit for
 * bit, and point the same way to `within` in each number of the direction (0: bit for bit).
 */
async function steady(page: Page, within: number, what: string): Promise<Ray> {
  let last = await rayNow(page);
  await expect
    .poll(
      async () => {
        await drawn(page, (await report(page)).frames + 4);
        const ray = await rayNow(page);
        const same = sameStart(ray, last) && [3, 4, 5].every((at) => Math.abs((ray[at] ?? Number.NaN) - (last[at] ?? Number.NaN)) <= within);
        last = ray;
        return same;
      },
      { message: what, timeout: 40_000 },
    )
    .toBe(true);
  return last;
}

// The sights camera, read from the cursor's ray the page posts each frame: it starts at the camera's place and points
// through the cursor (render/ray.ts), in 32-bit numbers (app/boot.ts). In a window as wide as a player's, so that the
// cursor's places below lie on the picture, clear of the readout and of the panel; the software renderer draws it at
// some 5 to 13 frames a second, and each of the camera's easings steps at most a tenth of a second a frame (follow.ts).
test.describe("the sights camera", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("pitch, classic's word: while he aims the view tips toward the cursor by the cursor's own angle off the middle and the camera stays where it stands; after he lets go the posted ray is the one before, bit for bit; with off chosen the same aim moves nothing", async ({ page }) => {
    test.setTimeout(150_000);
    const file = cameraFile();
    const classic = presetOf(file, "classic");
    expect(classic["ads_camera"]).toBe("pitch");
    const size = viewport(page);
    // The middle across, a fifth of the half height up: inside the dead zones even as they shrink while he aims, so
    // the cursor pushes nothing and the sights alone move the view.
    const at = placeOf(size, size.width / 2, size.height * 0.4);
    expect(at.cursorX).toBe(0);
    expect(Math.abs(at.cursorY)).toBeLessThan(numberOf(file, "dead_zone_y") * numberOf(file, "ads_dead_zone_scale"));
    await openWide(page, at);
    await inPanel(page, (panel) => panel.getByRole("button", { name: "classic", exact: true }).dispatchEvent("click"));
    const yaw = (await report(page)).cameraYaw;
    expect(yaw).toBeCloseTo(numberOf(classic, "turn_deg") * RADIANS, 9);
    const before = await steady(page, 0, "the camera rests under classic");
    // At rest the view looks down from classic's height and distance to the file's look height and look-ahead, and
    // the cursor's ray lies the cursor's angle above the view's middle, in its own upright plane (the cursor is in the
    // middle across): the angle whose tangent is the tangent of half the lens times the cursor's place up the screen.
    const rest = restingView(file, classic);
    const off = Math.atan(at.cursorY * Math.tan((numberOf(classic, "lens_vertical_fov_deg") * RADIANS) / 2)) / RADIANS;
    expect(Math.abs(pitchOf(before) - (rest - off))).toBeLessThan(1e-3);
    // The view may tip until its middle looks where the cursor looked: that ray is steeper than the table's floor, so
    // the floor does not stop it (nor the margin: his feet and head stay well inside it here).
    expect(rest - off).toBeGreaterThan(numberOf(file, "ads_flatten_floor_deg"));

    // He aims: the view tips until its middle looks where the cursor looked, so the cursor's ray turns flatter by the
    // cursor's own angle, to a ten-thousandth of a degree, keeps its heading, and starts where it did all along.
    await page.mouse.down({ button: "right" });
    await expect(box(page)).toHaveClass("lit");
    let aimed = before;
    let stayed = true;
    await expect
      .poll(
        async () => {
          aimed = await rayNow(page);
          stayed &&= sameStart(aimed, before);
          return Math.abs(pitchOf(before) - pitchOf(aimed) - off);
        },
        { message: "while he aims the view tips by the cursor's angle off the middle", timeout: 40_000 },
      )
      .toBeLessThan(1e-4);
    expect(stayed).toBe(true);
    expect(Math.abs(turned(before, aimed, yaw))).toBeLessThan(1e-4);

    // He lets go: the share eases out to none, the view eases back, and the posted ray is the one before, bit for bit.
    // (The look point may stall a few 64-bit ulps short of its old place, as follow.test.mjs says; the ray is posted in
    // 32 bits, whose ulp is some 500 million of those, so the chance that such a stall shows is about one in 100 million.)
    await page.mouse.up({ button: "right" });
    await expect(box(page)).not.toHaveClass("lit");
    await expect.poll(() => rayNow(page), { message: "after he lets go the posted ray is the one before", timeout: 40_000 }).toEqual(before);

    // "off" chosen in the panel (the word alone moves nothing): the same aim moves nothing. Every ray posted through
    // two seconds and twenty frames of aiming, by when the share is fully in on any machine, is the one before.
    await inPanel(page, async (panel) => {
      await panel.getByLabel("ads_camera", { exact: true }).selectOption("off");
    });
    expect(await rayNow(page)).toEqual(before);
    await page.mouse.down({ button: "right" });
    await expect(box(page)).toHaveClass("lit");
    const from = (await report(page)).frames;
    const until = Date.now() + 2000;
    let reads = 0;
    let frames = 0;
    while (Date.now() < until || frames < 20) {
      expect(await rayNow(page)).toEqual(before);
      reads += 1;
      await page.waitForTimeout(100);
      frames = (await report(page)).frames - from;
    }
    expect(await rayNow(page)).toEqual(before);
    await page.mouse.up({ button: "right" });
    await expect(box(page)).not.toHaveClass("lit");
    console.log(
      `the sights camera, classic's pitch: the cursor's ray ${pitchOf(before).toFixed(4)} degrees below level at rest (its view ${rest.toFixed(4)}), ` +
        `${pitchOf(aimed).toFixed(4)} while he aimed (the cursor ${off.toFixed(4)} above the middle), back bit for bit; ` +
        `with off chosen, ${reads + 1} reads through ${frames} frames of aiming, all the ray before`,
    );
  });

  test("the file's own camera only pushes sooner while he aims, its resting view being flatter than its floor; under foxhole's pan the camera slides toward the cursor while he aims, and back after", async ({ page }) => {
    test.setTimeout(150_000);
    const file = cameraFile();
    const foxhole = presetOf(file, "foxhole");
    expect([file["ads_camera"], foxhole["ads_camera"]]).toEqual(["pitch", "pan"]);
    const size = viewport(page);
    const deadX = numberOf(file, "dead_zone_x");
    const shrink = numberOf(file, "ads_dead_zone_scale");
    // Right of the middle by 0.45 of the half width, a fifth of the half height up: inside the whole dead zones, and
    // outside the sideways one once it shrinks while he aims (inside the upright one still).
    const side = placeOf(size, size.width * 0.725, size.height * 0.4);
    expect(side.cursorX).toBeGreaterThan(deadX * shrink);
    expect(side.cursorX).toBeLessThan(deadX);
    expect(Math.abs(side.cursorY)).toBeLessThan(numberOf(file, "dead_zone_y") * shrink);
    // The file's view at rest is flatter than its floor already: "pitch" cannot tip it (his floor of 36 degrees).
    const rest = restingView(file, file);
    const floor = numberOf(file, "ads_flatten_floor_deg");
    expect(rest).toBeLessThan(floor);
    await openWide(page, side);
    // The panel's "default" (the file's own preset numbers and word) places the camera at once, as a preset does: it
    // then rests exactly where the file's numbers put it, not a few ulps short of it after easing there.
    await inPanel(page, (panel) => panel.getByRole("button", { name: "default", exact: true }).dispatchEvent("click"));
    const yaw = (await report(page)).cameraYaw;
    expect(yaw).toBeCloseTo(numberOf(file, "turn_deg") * RADIANS, 9);
    const before = await steady(page, 0, "the file's camera rests");

    // He aims: the dead zones shrink, the cursor now pushes, and the view turns toward it; nothing tips (the cursor's
    // ray would tip more than a degree under a floor that let it) and the camera stays where it stands.
    await page.mouse.down({ button: "right" });
    await expect(box(page)).toHaveClass("lit");
    let aimed = before;
    let stayed = true;
    await expect
      .poll(
        async () => {
          aimed = await rayNow(page);
          stayed &&= sameStart(aimed, before);
          return turned(before, aimed, yaw);
        },
        { message: "while he aims the cursor pushes the view toward it", timeout: 40_000 },
      )
      .toBeGreaterThan(0.3);
    expect(stayed).toBe(true);
    const pushed = turned(before, aimed, yaw);
    const tipped = pitchOf(aimed) - pitchOf(before);
    expect(Math.abs(tipped)).toBeLessThan(0.1);
    // He lets go: the push eases back toward none by a share of the way each frame, so the view comes back to a
    // ten-thousandth of a degree, not to the bit; its start never moved.
    await page.mouse.up({ button: "right" });
    await expect(box(page)).not.toHaveClass("lit");
    await expect
      .poll(
        async () => {
          const ray = await rayNow(page);
          stayed &&= sameStart(ray, before);
          return Math.max(Math.abs(turned(before, ray, yaw)), Math.abs(pitchOf(ray) - pitchOf(before)));
        },
        { message: "after he lets go the view comes back", timeout: 40_000 },
      )
      .toBeLessThan(1e-4);
    expect(stayed).toBe(true);

    // Foxhole's preset, its word "pan", and the cursor at the picture's right edge: there the cursor pushes even at
    // rest, which turns the view a little as it eases in, but the camera's place does not move with a sideways push.
    await inPanel(page, (panel) => panel.getByRole("button", { name: "foxhole", exact: true }).dispatchEvent("click"));
    const edge = placeOf(size, size.width - 10, size.height / 2);
    expect(edge.cursorX).toBeGreaterThan(deadX);
    expect(numberOf(file, "camera_shift_side_m")).toBe(0);
    await cursorAt(page, edge);
    const turn = (await report(page)).cameraYaw;
    expect(turn).toBeCloseTo(numberOf(foxhole, "turn_deg") * RADIANS, 9);
    const resting = await steady(page, 1e-5, "the camera rests under foxhole with the cursor at the edge");
    // He aims: the camera slides toward the cursor, more than a metre. The camera and its look point ease after their
    // slid places at their own two rates (the file's 7 and 5 a second), so the view turns a little on the way; once
    // both rest, the camera has moved along the ground and its own right alone, its height the same bit for bit, its
    // direction the same within a tenth of a degree (the push grows a little as the dead zone shrinks), not tipped.
    await page.mouse.down({ button: "right" });
    await expect(box(page)).toHaveClass("lit");
    await expect
      .poll(async () => movedBy(resting, await rayNow(page), turn).right, { message: "while he aims the camera slides toward the cursor", timeout: 40_000 })
      .toBeGreaterThan(1);
    const slid = await steady(page, 1e-5, "the camera rests while he aims under foxhole");
    const slide = movedBy(resting, slid, turn);
    expect(slide.right).toBeGreaterThan(1);
    expect(slid[1]).toBe(resting[1]);
    expect(Math.abs(slide.forward)).toBeLessThan(1e-3);
    expect(Math.abs(turned(resting, slid, turn))).toBeLessThan(0.1);
    expect(Math.abs(pitchOf(slid) - pitchOf(resting))).toBeLessThan(0.1);
    // He lets go: the camera goes back to where it stood, bit for bit.
    await page.mouse.up({ button: "right" });
    await expect(box(page)).not.toHaveClass("lit");
    await expect
      .poll(async () => (await rayNow(page)).slice(0, 3), { message: "after he lets go the camera stands where it stood", timeout: 40_000 })
      .toEqual(resting.slice(0, 3));
    console.log(
      `the sights camera, the file's: its view at rest ${rest.toFixed(2)} degrees below level against a floor of ${floor}; while he aimed the cursor's ray ` +
        `turned ${pushed.toFixed(3)} degrees toward the cursor and ${tipped.toFixed(4)} in its pitch, its start the same; foxhole's pan: the camera ` +
        `slid ${slide.right.toFixed(2)} m toward the cursor (${slide.forward.toExponential(1)} m along its forward), its direction ` +
        `${turned(resting, slid, turn).toFixed(4)} degrees off once at rest, back bit for bit`,
    );
  });

  // In the wide window, where the committed render counts were measured (render-counts.json).
  test("the sights' line is drawn only while he aims: no segment before the press, its own segments in one draw call while the button is held, none after the release", async ({ page }) => {
    const file = cameraFile();
    const size = viewport(page);
    // The file's own camera with the cursor in the middle across, a fifth of the half height up: inside the dead zones
    // even as they shrink while he aims, and its resting view is flatter than its floor. So the aim moves nothing of
    // the view (the posted ray is held to that below), and what the counts gain is the line's alone.
    const at = placeOf(size, size.width / 2, size.height * 0.4);
    expect(at.cursorX).toBe(0);
    expect(Math.abs(at.cursorY)).toBeLessThan(numberOf(file, "dead_zone_y") * numberOf(file, "ads_dead_zone_scale"));
    expect(restingView(file, file)).toBeLessThan(numberOf(file, "ads_flatten_floor_deg"));
    await openWide(page, at);
    const ray = await steady(page, 0, "the camera rests");
    const rest = await report(page);
    // Before his first aim: the committed counts where this backend has some, and no segment drawn.
    const baseline = renderCounts["test-scene"]?.[rest.picture.backend];
    if (baseline !== null && baseline !== undefined) expect(rest.counters).toEqual(baseline);
    expect(rest.drawnSegments).toBe(0);
    const gained = (more: Record<string, number>): Record<string, number> =>
      Object.fromEntries(Object.entries(rest.counters).map(([name, count]) => [name, count + (more[name] ?? 0)]));

    // He aims. One read, once the echo is back and three more frames are drawn: the line's segments are one of the
    // counts cast/line.ts makes (the line; with the upright mark; a short shot's six; those with the mark), and the
    // renderer drew exactly that many lines more, in one draw call more, from one geometry and two programs more.
    await page.mouse.down({ button: "right" });
    await expect(box(page)).toHaveClass("lit");
    await drawn(page, (await report(page)).frames + 3);
    const aimed = await report(page);
    const segments = aimed.drawnSegments ?? 0;
    expect([1, 2, 6, 7]).toContain(segments);
    expect(aimed.counters).toEqual(gained({ drawCalls: 1, lines: segments, geometries: 1, programs: 2 }));
    expect(await rayNow(page)).toEqual(ray);

    // He lets go: no segment, the draw call and the lines gone; the geometry and the two programs stay for his next aim.
    await page.mouse.up({ button: "right" });
    await expect(box(page)).not.toHaveClass("lit");
    await drawn(page, (await report(page)).frames + 3);
    const after = await report(page);
    expect(after.drawnSegments).toBe(0);
    expect(after.counters).toEqual(gained({ geometries: 1, programs: 2 }));
    expect(await rayNow(page)).toEqual(ray);
    expect([after.errors, after.messages.refused]).toEqual([0, 0]);
    console.log(`the sights' line: ${segments} segments while he aimed (${rest.counters["lines"]} lines at rest, ${aimed.counters["lines"]} while he aimed), none before and none after`);
  });
});

/** The committed render counts, by scene and backend; `null` where a backend has none yet. */
const renderCounts = JSON.parse(readFileSync(new URL("./render-counts.json", import.meta.url), "utf8")) as Record<string, Record<string, Record<string, number> | null> | undefined>;
/** An angle brought into the half turn either side of none. */
const wrapped = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));
/** How far a figure drawn at `turn` (0 faces +z, a quarter turn +x) faces toward the camera's right of the camera's forward, in radians, for the camera's turn `yaw`. */
function headingOf(turn: number, yaw: number): number {
  const { right, forward } = axes(yaw);
  const [x, z] = [Math.sin(turn), Math.cos(turn)];
  return Math.atan2(x * right[0] + z * right[1], x * forward[0] + z * forward[1]);
}

// The page turns its own soldier's figure from its own aim every frame (three-picture.ts, `turnOwn`), where every
// other soldier stands as the server has him. A test can tell the two apart only while they differ: so the ray the
// server hears is held still here (report.ts, `holdRay`: every post still goes, with the ray of the last one before),
// while the cursor, and with it the page's own aim, goes to his other side.
test("his figure stands at the page's own turn: while the server hears a cursor that stands still the figure follows the cursor and the server's facing stays, and once it hears the cursor again its facing comes to the figure's", async ({ page }) => {
  const file = cameraFile();
  await open(page);
  const size = viewport(page);
  // To his left and to his right, inside the camera's dead zones: the cursor pushes nothing there, so the camera
  // stands still and the page's ray moves with the cursor alone. (A move is the window's to hear, wherever it lands.)
  const left = placeOf(size, size.width * 0.25, size.height * 0.6);
  const right = placeOf(size, size.width * 0.75, size.height * 0.6);
  for (const place of [left, right]) {
    expect(Math.abs(place.cursorX)).toBeLessThan(numberOf(file, "dead_zone_x"));
    expect(Math.abs(place.cursorY)).toBeLessThan(numberOf(file, "dead_zone_y"));
  }
  /**
   * Waits until the server's facing is the figure's turn. To the bit: he stands, so both sides turn him from the same
   * ray and the same place by the same rule, and the figure's turn is the pose's, which holds it in 32 bits.
   */
  const agreed = async (what: string): Promise<{ data: Report; facing: number; turn: number }> => {
    let last = await report(page);
    await expect
      .poll(async () => ((last = await report(page)), last.soldier !== null && last.drawnOwnTurn !== null && Math.fround(last.soldier.facing) === last.drawnOwnTurn), { message: what, timeout: 20_000 })
      .toBe(true);
    return { data: last, facing: last.soldier?.facing ?? Number.NaN, turn: last.drawnOwnTurn ?? Number.NaN };
  };
  // An agreement counts only for the moved cursor. Until the page draws from it the figure still stands at the turn
  // it had, which is the server's facing too: the two would agree about the cursor where it was. So first the page
  // must post a ray that leans to the camera's left (the cursor stood in the middle across), and draw twice after it.
  const yaw = (await report(page)).cameraYaw;
  const ahead: Ray = [0, 0, 0, axes(yaw).forward[0], 0, axes(yaw).forward[1]];
  await page.mouse.move(left.x, left.y);
  await expect.poll(async () => turned(ahead, await rayNow(page), yaw), { message: "the page posts a ray through the cursor to his left", timeout: 20_000 }).toBeLessThan(-5);
  await drawn(page, (await report(page)).frames + 2);
  const heard = await agreed("the server hears the cursor to his left: its facing is the figure's turn");
  expect(heard.data.cameraYaw).toBe(yaw);
  const start = headingOf(heard.turn, yaw);
  expect(start).toBeLessThan(-0.3);

  // From here the server hears the cursor where it stood. The cursor goes to his right: the figure follows it, by
  // more than a radian toward the camera's right, read once two reads four frames apart are one turn.
  await holdRay(page, true);
  await page.mouse.move(right.x, right.y);
  let swung = Number.NaN;
  const swing = async (): Promise<number> => {
    const first = await report(page);
    await drawn(page, first.frames + 4);
    const second = await report(page);
    if (first.drawnOwnTurn === null || first.drawnOwnTurn !== second.drawnOwnTurn) return 0;
    swung = second.drawnOwnTurn;
    return wrapped(headingOf(swung, yaw) - start);
  };
  await expect.poll(swing, { message: "the figure turns to the cursor on his other side", timeout: 20_000 }).toBeGreaterThan(1);
  // Through half a second of the server's ticks: its facing is the one before, to the bit, and the figure stays turned.
  const from = (await report(page)).tick;
  let reads = 0;
  let stayed = true;
  await expect
    .poll(
      async () => {
        const data = await report(page);
        reads += 1;
        stayed &&= data.soldier?.facing === heard.facing && data.drawnOwnTurn === swung;
        return data.tick - from;
      },
      { message: "the server ticks on while it hears the old cursor", timeout: 20_000, intervals: [50] },
    )
    .toBeGreaterThanOrEqual(15);
  expect(stayed).toBe(true);

  // The server hears the cursor again: its facing comes to the figure's turn, and the figure never moved for it.
  await holdRay(page, false);
  const followed = await agreed("once the server hears the cursor again, its facing comes to the figure's turn");
  expect(followed.turn).toBe(swung);
  expect(followed.facing).not.toBe(heard.facing);
  const end = await report(page);
  expect([end.errors, end.messages.refused, end.olderPosts, end.wrongKeys]).toEqual([0, 0, 0, 0]);
  console.log(
    `the page's own turn: the figure went ${wrapped(headingOf(swung, yaw) - start).toFixed(3)} rad toward the camera's right while the server's facing stayed ` +
      `${heard.facing.toFixed(4)} through ${reads} reads; then the server's facing came to ${followed.facing.toFixed(4)}, the figure's turn to its 32 bits`,
  );
});
