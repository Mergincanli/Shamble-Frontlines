// The live camera panel, in Chromium (change-set 4c, step 5): the backquote key shows it, a slider, a preset and the
// reset move the camera the same frame's table reads, "copy values" gives the camera file's own text, and a key
// typed into a slider is the slider's and never the soldier's. Where the camera stands is read from the game
// itself: the aim the server holds is where the camera's middle ray meets the floor (soldier.spec.ts).
import { expect, test } from "@playwright/test";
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

  // The panel is there and hidden; the backquote key shows it: a slider for each of the table's 23 numbers, a
  // button for "default" and for each of the file's presets, the reset and "copy values".
  await expect(panel).toBeHidden();
  await aimsBy(file, "the aim at rest, by the file's camera");
  const start = await report(page);
  await page.keyboard.press("Backquote");
  await expect(panel).toBeVisible();
  await expect(panel.locator('input[type="range"]')).toHaveCount(23);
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

  // A preset: its four numbers at once, on the sliders and under the camera; the turn swings the view.
  const foxhole = presets[4];
  if (foxhole === undefined) throw new Error("the file has no fifth preset");
  const four = { height_m: foxhole["height_m"] ?? 0, distance_m: foxhole["distance_m"] ?? 0, turn_deg: foxhole["turn_deg"] ?? 0, lens_vertical_fov_deg: foxhole["lens_vertical_fov_deg"] ?? 0 };
  expect(four).toEqual({ height_m: 52, distance_m: 42, turn_deg: 45, lens_vertical_fov_deg: 18 });
  await panel.getByRole("button", { name: "foxhole" }).click();
  expect(await focusIsThePages()).toBe(true);
  await expect(slider("height_m")).toHaveValue("52");
  await expect(shows("distance_m")).toHaveText("42.0");
  await expect(shows("turn_deg")).toHaveText("45.0");
  await expect(shows("lens_vertical_fov_deg")).toHaveText("18.0");
  await aimsBy({ ...file, ...four }, "the camera where the foxhole preset puts it");

  // The auto box and the angle's slider agree: unticked, the angle is the resting view's own, on the slider's step,
  // so the view holds where it is (within the step's tenth of a degree: 0.2 m on the floor); ticked, the word.
  const ahead = Math.min(file["look_ahead_max_m"] ?? 0, Math.max(file["look_ahead_min_m"] ?? 0, file["look_ahead_base_m"] ?? 0));
  const angle = Number(((Math.atan2(four.height_m - (file["look_height_m"] ?? 0), four.distance_m + ahead) * 180) / Math.PI).toFixed(1));
  await auto.dispatchEvent("click");
  await expect(auto).not.toBeChecked();
  await expect(slider("angle_override_deg")).toHaveValue(String(angle));
  await expect(shows("angle_override_deg")).toHaveText(angle.toFixed(1));
  expect(await copied()).toBe(textWith({ ...four, look_ahead_gain: gain, angle_override_deg: angle }));
  await aimsBy({ ...file, ...four }, "the view holds where it was when auto is unticked", 0.2);
  await auto.dispatchEvent("click");
  await expect(auto).toBeChecked();
  await expect(shows("angle_override_deg")).toHaveText("auto");
  expect(await copied()).toBe(textWith({ ...four, look_ahead_gain: gain }));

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

  // "default" is the file's own four preset numbers, and no more: the follow rates stay where the sliders put them.
  await panel.getByRole("button", { name: "default" }).dispatchEvent("click");
  await expect(slider("height_m")).toHaveValue(String(file["height_m"]));
  await expect(slider("camera_follow_rate_per_s")).toHaveValue("0.5");

  // The reset: the file's own values again, on the sliders, in the copied text and under the camera. (Its time
  // would not tell a placed camera from an eased one, since the file's own rates come back with it.)
  await panel.getByRole("button", { name: "Reset" }).dispatchEvent("click");
  await expect(slider("height_m")).toHaveValue(String(file["height_m"]));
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
  console.log(`the camera panel: 23 sliders, ${presets.length} presets; a preset placed the camera in ${presetTook} ms with both follow rates at 0.5 a second; ${end.posts} posts, 0 refused`);
});
