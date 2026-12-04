// The live camera panel, in Chromium (change-set 4c, step 5): the backquote key shows it, a slider, a preset and the
// reset move the camera the same frame's table reads, "copy values" gives the camera file's own text, and a key
// typed into a slider is the slider's and never the soldier's. Where the camera stands is read from the game
// itself: the aim the server holds is where the camera's middle ray meets the floor (soldier.spec.ts).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import { builtText, middleMeets, needsBuild, type Point, report, running, soldier } from "./report.ts";

test.beforeAll(() => void needsBuild());
// A small picture: the software renderer draws it several times as fast, and every step of this test waits on a
// frame. Nothing here depends on the picture's size: the cursor rests in its middle, and the panel scrolls.
test.use({ viewport: { width: 640, height: 400 } });

type Preset = { id: string } & Record<string, number>;

test("backquote shows the camera panel; a slider, a preset and the reset move the camera; copy values gives the camera file's text; a key typed into a slider is not the soldier's", async ({ page, context }) => {
  test.setTimeout(150_000);
  const fileText = builtText("camera/follow.json");
  // The file's numbers, for the camera's own sums, and its presets.
  const file = JSON.parse(fileText) as Record<string, number>;
  const presets = (JSON.parse(fileText) as { presets: Preset[] }).presets;
  const floor = (JSON.parse(builtText("maps/test-scene.json")) as { bounds: { min: Point } }).bounds.min[1];
  /** The camera file's text with `changes` in it: the file's keys are in the one form's order already. */
  const textWith = (changes: Record<string, number | string>): string => `${JSON.stringify({ ...file, ...changes }, null, 2)}\n`;
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await running(page, 30);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  /** The cursor back in the picture's middle, inside the dead zone: the camera comes to rest. */
  const middle = (): Promise<void> => page.mouse.move(size.width / 2, size.height / 2, { steps: 4 });
  /** Waits until he stands and the aim is where the middle ray of a camera with `table`'s values meets the floor. */
  const aimsBy = async (table: Record<string, number>, what: string, within = 0.05): Promise<void> => {
    await middle();
    await soldier(
      page,
      (own) => {
        const meets = middleMeets(table, own, floor);
        return own.speed === 0 && own.aim !== null && Math.hypot(own.aim[0] - meets[0], own.aim[2] - meets[2]) < within;
      },
      what,
    );
  };
  const panel = page.locator("#camera-panel");
  const slider = (name: string) => panel.getByLabel(name, { exact: true });
  const shows = (name: string) => slider(name).locator("xpath=following-sibling::output[1]");
  const auto = panel.getByRole("checkbox");
  const copy = panel.locator("> button");
  const box = panel.locator("textarea");
  const focusIsThePages = (): Promise<boolean> => page.evaluate(() => document.activeElement === document.body);
  /**
   * "Copy values" pressed: the text it gives, read from the panel's own box. Each kind of control is pressed with
   * the mouse once below; every other press is the click alone, so the cursor stays in the picture's middle and the
   * camera at rest (a cursor over the panel pushes the view, as anywhere near an edge).
   */
  const copied = async (byMouse = false): Promise<string> => {
    await (byMouse ? copy.click() : copy.dispatchEvent("click"));
    return box.evaluate((element: HTMLTextAreaElement) => element.value);
  };
  /** What the clipboard holds, once the browser has taken a copy. */
  const clipboard = (text: string): Promise<void> => expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(text);

  // The panel is there and hidden; the backquote key shows it: a slider for each of the table's 28 numbers (the
  // sights' word is no number), a button for "default" and for each of the file's presets, the reset and "copy values".
  await expect(panel).toBeHidden();
  await aimsBy(file, "the aim at rest, by the file's camera");
  const start = await report(page);
  await page.keyboard.press("Backquote");
  await expect(panel).toBeVisible();
  await expect(panel.locator('input[type="range"]')).toHaveCount(28);
  expect(presets.map((preset) => preset.id)).toEqual(["classic", "tactical", "iso", "iso-plus", "foxhole"]);
  await expect(panel.locator(".presets button")).toHaveText(["default", ...presets.map((preset) => preset.id), "Reset"]);
  await expect(shows("height_m")).toHaveText((file["height_m"] ?? 0).toFixed(1));
  await expect(auto).toBeChecked();
  await expect(slider("angle_override_deg")).toBeDisabled();
  await expect(shows("angle_override_deg")).toHaveText("auto");
  expect(await copied()).toBe(fileText);
  await clipboard(fileText);
  await expect(copy).toHaveText("Copied");
  await expect(box).toBeHidden();
  // The sights' word: a choice of the schema's three words, standing at the file's.
  const word = panel.getByLabel("ads_camera", { exact: true });
  await expect(word).toHaveValue(String(file["ads_camera"]));
  await expect(word.locator("option")).toHaveText(["pitch", "pan", "off"]);

  // A slider moved: the panel shows the number, the camera stands by it, and the copied text holds it.
  await slider("height_m").fill("30");
  await expect(shows("height_m")).toHaveText("30.0");
  await expect(slider("height_m")).toBeFocused();
  // W typed while the slider has the focus is the slider's: no press is made and the soldier stays where he stands.
  const rest = await soldier(page, (own) => own.speed === 0 && own.grounded, "the soldier stands");
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(600);
  const still = await soldier(page, () => true, "he is still there");
  expect([still.x, still.z, still.speed]).toEqual([rest.x, rest.z, 0]);
  expect((await report(page)).presses.made).toBe(start.presses.made);
  await page.keyboard.up("KeyW");
  // And so is a key typed with the focus on one of the panel's buttons.
  await panel.getByRole("button", { name: "classic" }).focus();
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(400);
  const stillThere = await soldier(page, () => true, "he is still there");
  expect([stillThere.x, stillThere.z, stillThere.speed, (await report(page)).presses.made]).toEqual([rest.x, rest.z, 0, start.presses.made]);
  await page.keyboard.up("KeyW");
  // The table changed since the last copy: the button no longer says "Copied".
  await expect(copy).toHaveText("Copy values");
  expect(await copied()).toBe(textWith({ height_m: 30 }));
  await aimsBy({ ...file, height_m: 30 }, "the camera 30 m up, by the slider");

  // Each kind of control pressed with the mouse lets go of the focus, so the keys are the game's again: a slider
  // (the look-ahead's gain, which moves nothing while the camera rests), the auto box and "copy values".
  await slider("look_ahead_gain").click();
  expect(await focusIsThePages()).toBe(true);
  const gain = Number(await slider("look_ahead_gain").inputValue());
  await auto.uncheck();
  expect(await focusIsThePages()).toBe(true);
  await expect(slider("angle_override_deg")).toBeEnabled();
  await auto.dispatchEvent("click");
  await expect(auto).toBeChecked();
  expect(await copied(true)).toBe(textWith({ height_m: 30, look_ahead_gain: gain }));
  await clipboard(textWith({ height_m: 30, look_ahead_gain: gain }));
  expect(await focusIsThePages()).toBe(true);
  await page.keyboard.down("KeyW");
  await soldier(page, (own) => own.speed > 3, "W walks him once the controls are let go");
  await page.keyboard.up("KeyW");
  expect((await report(page)).presses.made).toBe(start.presses.made + 1);

  // A preset: its five numbers and its word at once, on the sliders and under the camera; the turn swings the view.
  // The word chosen lets go of the focus as well, and goes into the table at once: the copied text holds it.
  await word.selectOption("off");
  expect(await focusIsThePages()).toBe(true);
  await expect(word).toHaveValue("off");
  expect((JSON.parse(await copied()) as { ads_camera: unknown }).ads_camera).toBe("off");
  const foxhole = presets[4];
  if (foxhole === undefined) throw new Error("the file has no fifth preset");
  const four = { height_m: foxhole["height_m"] ?? 0, distance_m: foxhole["distance_m"] ?? 0, turn_deg: foxhole["turn_deg"] ?? 0, lens_vertical_fov_deg: foxhole["lens_vertical_fov_deg"] ?? 0 };
  expect(four).toEqual({ height_m: 52, distance_m: 42, turn_deg: 45, lens_vertical_fov_deg: 18 });
  // Its sights: the slide's reach and the word, which the word's control then shows (over the "off" chosen above).
  const sights = { ads_slide_reach_m: foxhole["ads_slide_reach_m"] ?? 0, ads_camera: String(foxhole["ads_camera"]) };
  expect(sights).toEqual({ ads_slide_reach_m: 16, ads_camera: "pan" });
  await panel.getByRole("button", { name: "foxhole" }).click();
  expect(await focusIsThePages()).toBe(true);
  await expect(slider("height_m")).toHaveValue("52");
  await expect(shows("distance_m")).toHaveText("42.0");
  await expect(shows("turn_deg")).toHaveText("45.0");
  await expect(shows("lens_vertical_fov_deg")).toHaveText("18.0");
  await expect(shows("ads_slide_reach_m")).toHaveText("16.00");
  await expect(word).toHaveValue("pan");
  await aimsBy({ ...file, ...four }, "the camera where the foxhole preset puts it");

  // The auto box and the angle's slider agree: unticked, the angle is the resting view's own, on the slider's step,
  // so the view holds where it is (within the step's tenth of a degree: 0.2 m on the floor); ticked, the word.
  const ahead = Math.min(file["look_ahead_max_m"] ?? 0, Math.max(file["look_ahead_min_m"] ?? 0, file["look_ahead_base_m"] ?? 0));
  const angle = Number(((Math.atan2(four.height_m - (file["look_height_m"] ?? 0), four.distance_m + ahead) * 180) / Math.PI).toFixed(1));
  await auto.dispatchEvent("click");
  await expect(auto).not.toBeChecked();
  await expect(slider("angle_override_deg")).toHaveValue(String(angle));
  await expect(shows("angle_override_deg")).toHaveText(angle.toFixed(1));
  expect(await copied()).toBe(textWith({ ...four, ...sights, look_ahead_gain: gain, angle_override_deg: angle }));
  await aimsBy({ ...file, ...four }, "the view holds where it was when auto is unticked", 0.2);
  await auto.dispatchEvent("click");
  await expect(auto).toBeChecked();
  await expect(shows("angle_override_deg")).toHaveText("auto");
  expect(await copied()).toBe(textWith({ ...four, ...sights, look_ahead_gain: gain }));

  // A preset puts the camera in its new place at once, with no easing: with both follow rates at their slowest, 0.5
  // a second, an eased camera would need more than ten seconds to come within 5 cm from tens of metres away; a
  // placed one is there as soon as the next blocks say so. (That the reset ends with the same call is the panel's
  // logic's own test, camera/settings.test.mjs.)
  await slider("camera_follow_rate_per_s").fill("0.5");
  await slider("look_follow_rate_per_s").fill("0.5");
  const slow = { camera_follow_rate_per_s: 0.5, look_follow_rate_per_s: 0.5 };
  const tactical = presets[1];
  if (tactical === undefined) throw new Error("the file has no second preset");
  const pressed = Date.now();
  await panel.getByRole("button", { name: "tactical" }).dispatchEvent("click");
  await aimsBy({ ...file, ...slow, height_m: tactical["height_m"] ?? 0, distance_m: tactical["distance_m"] ?? 0, turn_deg: tactical["turn_deg"] ?? 0 }, "the camera where the tactical preset puts it");
  const presetTook = Date.now() - pressed;
  expect(presetTook).toBeLessThan(4_000);

  // "default" is the file's own five preset numbers and its word, and no more: the follow rates stay where the
  // sliders put them.
  await panel.getByRole("button", { name: "default" }).dispatchEvent("click");
  await expect(slider("height_m")).toHaveValue(String(file["height_m"]));
  await expect(shows("ads_slide_reach_m")).toHaveText((file["ads_slide_reach_m"] ?? 0).toFixed(2));
  await expect(word).toHaveValue(String(file["ads_camera"]));
  await expect(slider("camera_follow_rate_per_s")).toHaveValue("0.5");
  // A word chosen now is taken back by the reset, as every number is.
  await word.selectOption("off");
  await expect(word).toHaveValue("off");

  // The reset: the file's own values again, on the sliders, in the copied text and under the camera. (Its time
  // would not tell a placed camera from an eased one, since the file's own rates come back with it.)
  await panel.getByRole("button", { name: "Reset" }).dispatchEvent("click");
  await expect(slider("height_m")).toHaveValue(String(file["height_m"]));
  await expect(word).toHaveValue(String(file["ads_camera"]));
  await expect(slider("camera_follow_rate_per_s")).toHaveValue(String(file["camera_follow_rate_per_s"]));
  expect(await copied()).toBe(fileText);
  await aimsBy(file, "the file's camera again after the reset");

  // A browser that refuses the clipboard: the text stands in the panel's box, selected, to copy by hand; a click on
  // the picture then gives the keys back.
  await slider("height_m").fill("31");
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("refused"));
  });
  await copy.dispatchEvent("click");
  await expect(box).toBeVisible();
  const selected = await box.evaluate((element: HTMLTextAreaElement) => [element.value, element.value.slice(element.selectionStart, element.selectionEnd), document.activeElement === element]);
  expect(selected).toEqual([textWith({ height_m: 31 }), textWith({ height_m: 31 }), true]);
  await page.keyboard.press("Backquote");
  await expect(panel).toBeVisible();
  await page.mouse.click(size.width / 2, size.height / 2);
  expect(await focusIsThePages()).toBe(true);

  // The backquote key hides the panel again, also with the focus on one of its sliders, and a hidden panel holds
  // no focus: W then walks him.
  await slider("height_m").focus();
  await page.keyboard.press("Backquote");
  await expect(panel).toBeHidden();
  expect(await focusIsThePages()).toBe(true);
  await page.keyboard.down("KeyW");
  await soldier(page, (own) => own.speed > 3, "W walks him once the panel is hidden");
  await page.keyboard.up("KeyW");
  // The match ran on through all of it.
  const end = await report(page);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
  await expect(page.locator("#notice")).toBeHidden();
  console.log(`the camera panel: 28 sliders, ${presets.length} presets; a preset placed the camera in ${presetTook} ms with both follow rates at 0.5 a second; ${end.posts} posts, 0 refused`);
});

// The three tests the panel's later changes owed until CI's Chromium time allowed them (change-set 4c-2, step 7):
// the typed values and the yellow names (his wishes of 2026-11-30, his YELLOW (c)) and the plain words on a name
// (his wish of 2026-12-01).

/** The page with the panel shown and the cursor at rest in the picture's middle, inside the dead zone. */
async function withPanel(page: Page) {
  await page.goto("/");
  await running(page, 30);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  await page.mouse.move(size.width / 2, size.height / 2);
  await page.keyboard.press("Backquote");
  const panel = page.locator("#camera-panel");
  await expect(panel).toBeVisible();
  const slider = (name: string) => panel.getByLabel(name, { exact: true });
  /** The value shown beside a slider: a click on it puts the text box in its place. */
  const shows = (name: string) => slider(name).locator("xpath=following-sibling::output[1]");
  const typedBox = (name: string) => panel.getByLabel(`${name}, typed`, { exact: true });
  /** A number's name in the panel: the word that turns yellow, and that the mouse rests on for its plain words. */
  const nameOf = (name: string) => panel.locator(".row > span").filter({ hasText: new RegExp(`^${name}$`) });
  return { size, panel, slider, shows, typedBox, nameOf };
}

test("a value can be typed: a decimal comma is a point, a number past an end is held there, Escape and a text that is no number change nothing, and the keys typed stay the box's", async ({ page }) => {
  const file = JSON.parse(builtText("camera/follow.json")) as Record<string, number>;
  const floor = (JSON.parse(builtText("maps/test-scene.json")) as { bounds: { min: Point } }).bounds.min[1];
  const { panel, slider, shows, typedBox } = await withPanel(page);
  const copy = panel.locator("> button");
  const box = panel.locator("textarea");
  /** "Copy values" pressed by the click alone (the cursor stays in the picture's middle): the text's numbers. */
  const copied = async (): Promise<Record<string, number | string>> => {
    await copy.dispatchEvent("click");
    return JSON.parse(await box.evaluate((element: HTMLTextAreaElement) => element.value)) as Record<string, number | string>;
  };
  /** A click on a value, `keys` typed over it, then Enter or Escape. */
  const type = async (name: string, keys: string, last: "Enter" | "Escape" = "Enter"): Promise<void> => {
    await shows(name).dispatchEvent("click");
    await typedBox(name).fill(keys);
    await page.keyboard.press(last);
    await expect(typedBox(name)).toHaveCount(0);
  };
  const first = (file["height_m"] ?? 0).toFixed(1);
  await expect(shows("height_m")).toHaveText(first);

  // A click puts a text box in the value's place, the value in it and the focus on it; Escape drops it unchanged.
  await shows("height_m").dispatchEvent("click");
  await expect(typedBox("height_m")).toHaveValue(first);
  await expect(typedBox("height_m")).toBeFocused();
  await expect(shows("height_m")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(typedBox("height_m")).toHaveCount(0);
  await expect(shows("height_m")).toHaveText(first);

  // A number with a decimal comma, Enter: the value shown, the slider, the copied text and the camera all follow,
  // and the keys are the game's again.
  await type("height_m", "30,5");
  await expect(shows("height_m")).toHaveText("30.5");
  await expect(slider("height_m")).toHaveValue("30.5");
  expect((await copied())["height_m"]).toBe(30.5);
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await soldier(
    page,
    (own) => {
      const meets = middleMeets({ ...file, height_m: 30.5 }, own, floor);
      return own.speed === 0 && own.aim !== null && Math.hypot(own.aim[0] - meets[0], own.aim[2] - meets[2]) < 0.05;
    },
    "the camera stands 30.5 m up: the aim is where its middle ray meets the floor",
  );

  // A number past the slider's end is held at the end (the end is the schema's, read from the slider itself).
  const end = Number(await slider("height_m").getAttribute("max"));
  expect(end).toBeGreaterThan(30.5);
  await type("height_m", String(end * 4));
  await expect(shows("height_m")).toHaveText(end.toFixed(1));
  expect((await copied())["height_m"]).toBe(end);

  // A text that is no number changes nothing, and neither does a number dropped with Escape; the word "auto" is
  // the angle's alone.
  for (const bad of ["abc", "1,2,3", "", "1e3", "auto"]) {
    await type("height_m", bad);
    await expect(shows("height_m"), `after "${bad}"`).toHaveText(end.toFixed(1));
  }
  await type("height_m", "77", "Escape");
  await expect(shows("height_m")).toHaveText(end.toFixed(1));
  expect((await copied())["height_m"]).toBe(end);

  // Keys typed in the box are the box's: W does not walk him, and a backquote does not hide the panel.
  const rest = await soldier(page, (own) => own.speed === 0 && own.grounded, "the soldier stands");
  const made = (await report(page)).presses.made;
  await shows("turn_deg").dispatchEvent("click");
  await expect(typedBox("turn_deg")).toBeFocused();
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(500);
  await page.keyboard.up("KeyW");
  await page.keyboard.press("Backquote");
  await expect(panel).toBeVisible();
  await expect(typedBox("turn_deg")).toHaveValue("w`");
  const still = await soldier(page, () => true, "he is still there");
  expect([still.x, still.z, still.speed, (await report(page)).presses.made]).toEqual([rest.x, rest.z, 0, made]);
  await page.keyboard.press("Escape");
  await expect(shows("turn_deg")).toHaveText((file["turn_deg"] ?? 0).toFixed(1));
  const after = await report(page);
  expect([after.errors, after.messages.refused]).toEqual([0, 0]);
});

test("a number's name is yellow while the number is in use: at rest, at the top edge, and no longer once its number stops", async ({ page }) => {
  const file = JSON.parse(builtText("camera/follow.json")) as Record<string, number>;
  const { size, panel, nameOf } = await withPanel(page);
  const sorted = (names: readonly string[]): string[] => [...names].sort();
  const lit = async (): Promise<string[]> => sorted(await panel.locator(".row > span.in-use").allTextContents());
  // The six that are always at work: the five that place the camera and its lens, and the look-ahead's base.
  const always = ["height_m", "distance_m", "turn_deg", "lens_vertical_fov_deg", "look_height_m", "look_ahead_base_m"];
  // What the camera file's own numbers make of the two places this test reads, by the follow camera's sums: at
  // rest the look-ahead is its base, held by its near end; at the top edge it is the base and the forward range
  // times the gain, held by its far end. A camera file whose numbers no longer do so fails here, by name.
  const [base, near, far] = [file["look_ahead_base_m"] ?? 0, file["look_ahead_min_m"] ?? 0, file["look_ahead_max_m"] ?? 0];
  expect(base, "at rest the look-ahead's near end holds it").toBeLessThan(near);
  expect(near).toBeLessThan(far);
  expect(base + 0.9 * (file["look_forward_range_m"] ?? 0) * (file["look_ahead_gain"] ?? 0), "at the top edge its far end holds it").toBeGreaterThan(far);
  const atRest = sorted([...always, "look_ahead_min_m"]);
  const atTop = sorted([...always, "dead_zone_y", "look_ahead_gain", "look_forward_range_m", "camera_shift_forward_m", "look_ahead_max_m"]);

  // At rest, at his values. The panel says what the colour means, and the colour is the mark's.
  await expect.poll(lit, { message: "the names in use at rest", timeout: 30_000, intervals: [200] }).toEqual(atRest);
  await expect(panel.locator(".legend")).toHaveText("A name is yellow while its number is in use.");
  const colour = (name: string): Promise<string> => nameOf(name).evaluate((span) => getComputedStyle(span).color);
  expect(await colour("height_m")).toBe("rgb(255, 216, 74)");
  expect(await colour("dead_zone_y")).not.toBe("rgb(255, 216, 74)");

  // The cursor to the screen's top edge: while the push eases its rate is in use ...
  await page.mouse.move(size.width / 2, 2, { steps: 4 });
  await expect.poll(lit, { message: "the push's rate is in use while the push eases", timeout: 15_000, intervals: [50] }).toContain("edge_push_rate_per_s");
  // ... and once it has settled the rate's mark is gone, while the numbers of the top edge stay yellow (his (c):
  // yellow whenever its situation is on, also where another number cuts its result off).
  await expect.poll(lit, { message: "the names in use with the cursor at the top edge, settled", timeout: 30_000, intervals: [200] }).toEqual(atTop);

  // Back in the middle: the top edge's names lose their marks again.
  await page.mouse.move(size.width / 2, size.height / 2, { steps: 4 });
  await expect.poll(lit, { message: "the names in use back at rest", timeout: 30_000, intervals: [200] }).toEqual(atRest);
  expect((await report(page)).errors).toBe(0);
});

/** The plain words the panel holds for one number (packages/client/src/camera/plain.ts), read from the source as text. */
function plainWords(name: string): string {
  const source = readFileSync(fileURLToPath(new URL("../../../client/src/camera/plain.ts", import.meta.url)), "utf8");
  const found = new RegExp(`^  ${name}: "(.*)",$`, "m").exec(source);
  if (found === null || found[1] === undefined) throw new Error(`plain.ts has no text for ${name}`);
  return found[1];
}

test("a name's plain words come once the mouse has rested on it for 5 seconds, and go with the mouse, with a scroll and with the panel", async ({ page }) => {
  const { size, panel, nameOf } = await withPanel(page);
  const tip = panel.locator(".tip");
  const before = await report(page);
  /** Puts the mouse on a number's name, scrolled into the panel's view first. */
  const over = async (name: string): Promise<void> => {
    await nameOf(name).scrollIntoViewIfNeeded();
    const at = await nameOf(name).boundingBox();
    if (at === null) throw new Error(`${name} has no place in the panel`);
    await page.mouse.move(at.x + 20, at.y + at.height / 2, { steps: 3 });
  };
  const away = (): Promise<void> => page.mouse.move(8, size.height - 8, { steps: 3 });
  await expect(tip).toBeHidden();
  // From here the test steers the page's clock: the five seconds cost the run none.
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 1000);

  // Nothing after 4 seconds on a name; after 5, the name's own words.
  await over("dead_zone_x");
  await page.clock.fastForward(4000);
  await expect(tip).toBeHidden();
  await page.clock.fastForward(1100);
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText(plainWords("dead_zone_x"));
  expect(plainWords("dead_zone_x")).toMatch(/^How far the mouse may move left or right/);
  // Gone when the mouse leaves the name, and a rest shorter than the 5 seconds brings nothing, also later.
  await away();
  await expect(tip).toBeHidden();
  await over("look_height_m");
  await page.clock.fastForward(2500);
  await away();
  await page.clock.fastForward(4000);
  await expect(tip).toBeHidden();
  // Another name, another text; and it goes when the panel scrolls.
  await over("height_m");
  await page.clock.fastForward(5100);
  await expect(tip).toHaveText(plainWords("height_m"));
  await expect(tip).toBeVisible();
  await panel.evaluate((host) => host.scrollBy(0, 40));
  await expect(tip).toBeHidden();
  // Gone with the panel: a rest that was still waiting when the panel hid brings nothing after it shows again.
  await over("distance_m");
  await page.clock.fastForward(2000);
  await page.keyboard.press("Backquote");
  await page.clock.fastForward(5000);
  await page.keyboard.press("Backquote");
  await page.clock.fastForward(100);
  await expect(panel).toBeVisible();
  await expect(tip).toBeHidden();
  // The clock is the page's own again, and the match went on through all of it.
  await page.clock.resume();
  await expect.poll(async () => (await report(page)).tick, { message: "the match goes on", timeout: 20_000 }).toBeGreaterThan(before.tick + 30);
  const end = await report(page);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
  await expect(page.locator("#notice")).toBeHidden();
});
