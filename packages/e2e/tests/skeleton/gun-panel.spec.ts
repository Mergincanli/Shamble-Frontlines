// The live gun panel, in Chromium (his order of 2026-12-11): the backquote key shows it with the camera panel, a number
// changed there is played by the running match, one it cannot play is refused and named, the view's kick widens the
// drawn picture and moves no aim, "Reset" gives the content's gun back and "Copy values" his Export's names. The shots
// are read tick by tick from the blocks, so a slow picture changes no number here. Q turns the panel to the gun he takes
// up, and each gun keeps what was tuned on it.
import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { builtText, needsBuild, postedRay, type Ray, type Report, report, running, soldier, ticks, watch } from "./report.ts";

test.beforeAll(() => void needsBuild());
// A small picture, as the camera panel's test has it. The two panels cover most of it, so they are hidden to fire.
test.use({ viewport: { width: 640, height: 400 } });

const numbers = (name: string): Record<string, number> => JSON.parse(builtText(name)) as Record<string, number>;
const AT = { x: 320, y: 320 };

/** The two panels shown or hidden, by the backquote key. */
async function panels(page: Page, shown: boolean): Promise<void> {
  await page.keyboard.press("Backquote");
  for (const id of ["#camera-panel", "#gun-panel"]) await (shown ? expect(page.locator(id)).toBeVisible() : expect(page.locator(id)).toBeHidden());
}

/** Fire held on the picture until `shots` more have come: the ticks from each of them to the next. */
async function gaps(page: Page, shots: number): Promise<number[]> {
  await panels(page, false);
  const from = (await ticks(page)).at(-1);
  if (from === undefined) throw new Error("no tick was kept");
  await page.mouse.move(AT.x, AT.y);
  await page.mouse.down();
  await expect.poll(async () => (await report(page)).shots.taken, { timeout: 30_000, intervals: [100] }).toBeGreaterThanOrEqual(from.taken + shots);
  await page.mouse.up();
  const kept = await ticks(page, from.tick);
  const fired = kept.filter((sample, at) => at > 0 && sample.taken > (kept[at - 1]?.taken ?? 0)).map((sample) => sample.tick);
  await panels(page, true);
  return fired.slice(1, shots).map((tick, at) => tick - (fired[at] ?? 0));
}

/** Both guns' five numbers as the content has them, under the names "Copy values" gives them. */
const start = (): Record<string, number> => {
  const five = ["fire_interval_s", "recoil_view_kick", "spread_rest_ads_rad", "spread_rest_rad", "sprint_to_fire_delay_s"];
  return Object.fromEntries(["smg", "rifle"].flatMap((id) => five.map((name) => [`${id}.${name}`, numbers(`weapons/${id}.json`)[name] ?? Number.NaN])));
};

/** Opens the page with every tick kept, and gives the panel's parts. */
async function opened(page: Page, context: BrowserContext) {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await watch(page);
  await page.goto("/");
  await running(page, 30);
  await page.mouse.move(AT.x, AT.y);
  const panel = page.locator("#gun-panel");
  const slider = (name: string) => panel.getByLabel(name, { exact: true });
  const shows = (name: string) => slider(name).locator("xpath=following-sibling::output[1]");
  const refused = panel.locator(".refused");
  const readout = page.locator("#overlay pre");
  /** A value typed over the one shown. */
  const type = async (name: string, text: string): Promise<void> => {
    await shows(name).dispatchEvent("click");
    await panel.getByLabel(`${name}, typed`, { exact: true }).fill(text);
    await page.keyboard.press("Enter");
  };
  /** "Copy values": the numbers in the text it gives, beside its note. */
  const copied = async (): Promise<Record<string, number>> => {
    await panel.getByRole("button", { name: "Copy values" }).dispatchEvent("click");
    await expect(panel.getByRole("button", { name: "Copied" })).toBeVisible();
    const { note, ...values } = JSON.parse(await page.evaluate(() => navigator.clipboard.readText())) as { note: string } & Record<string, number>;
    expect(note).toContain("SPREAD-SIGHTS (b)");
    return values;
  };
  const tuned = async (): Promise<string> => (await report(page)).gunTuned;
  return { panel, slider, shows, refused, readout, type, copied, tuned };
}

test("the gun panel: a number is played live or refused by name, the kick widens the picture and moves no aim, Reset and Copy values", async ({ page, context }) => {
  test.setTimeout(150_000);
  const smg = numbers("weapons/smg.json");
  const { panel, slider, shows, refused, readout, type, copied, tuned } = await opened(page, context);

  // Both panels hide and show together; the gun's stands at the content's numbers.
  await expect(panel).toBeHidden();
  await panels(page, true);
  await expect(panel.locator('input[type="range"]')).toHaveCount(5);
  await expect(shows("fire_interval_s")).toHaveText("0.072");
  await expect(panel.locator(".row").first()).toContainText("833 a minute");
  expect(await copied()).toEqual(start());
  expect(await tuned()).toBe("");

  // A press on the panel is the panel's: it fires nothing, and neither does a key typed into a slider walk him.
  const before = await report(page);
  await panel.locator("h2").hover();
  await page.mouse.down();
  await slider("spread_rest_rad").focus();
  await page.keyboard.down("KeyW");
  await page.waitForTimeout(400);
  await page.keyboard.up("KeyW");
  await page.mouse.up();
  const after = await report(page);
  expect([after.presses.made, after.shots.taken]).toEqual([before.presses.made, 0]);

  // The SMG as the content has it, then 0.2 s between two shots: six ticks, every time, in the same match.
  const ticksOf = (seconds: number): number => seconds * before.tickHz;
  const own = await gaps(page, 9);
  const pace = ticksOf(smg["fire_interval_s"] ?? Number.NaN);
  expect(own.every((gap) => gap === Math.floor(pace) || gap === Math.ceil(pace)), own.join(" ")).toBe(true);
  expect(Math.abs(own.reduce((sum, gap) => sum + gap, 0) - own.length * pace)).toBeLessThanOrEqual(1);
  await slider("fire_interval_s").fill("0.2");
  await expect(shows("fire_interval_s")).toHaveText("0.200");
  await expect.poll(tuned).toBe("smg");
  await expect(readout).toContainText("tuned live: smg");
  expect(await gaps(page, 5)).toEqual([6, 6, 6, 6]);

  // A number no content could hold is refused by the panel, one faster than a tick by the simulation: both are said, and
  // the panel goes back to the numbers in force.
  await type("fire_interval_s", "11");
  await expect(refused).toHaveText("Not taken: fire_interval_s goes from just over 0 to 10.");
  await expect(shows("fire_interval_s")).toHaveText("0.200");
  await type("fire_interval_s", "0.01");
  await expect(refused).toHaveText("Not taken: no gun the match can play has these numbers: it fires at most 30 times a second.");
  await expect(shows("fire_interval_s")).toHaveText("0.200");
  await type("sprint_to_fire_delay_s", "0,5");
  await expect(refused).toHaveText("");
  await expect(shows("sprint_to_fire_delay_s")).toHaveText("0.50");

  // The view's kick, 5: the picture widens on his shots and comes back, and the ray the page posts stays where it was.
  await type("recoil_view_kick", "5");
  expect(await copied()).toEqual({ ...start(), "smg.fire_interval_s": 0.2, "smg.sprint_to_fire_delay_s": 0.5, "smg.recoil_view_kick": 5 });
  await panels(page, false);
  await page.mouse.move(AT.x, AT.y);
  await soldier(page, (his) => his.speed === 0, "he stands");
  /** The most any part of a ray differs from the same part of another. */
  const apart = (one: Ray | null, other: Ray | null): number => Math.max(...(one ?? [Number.NaN]).map((part, at) => Math.abs(part - (other?.[at] ?? Number.NaN))));
  // The cursor came from the panel: the camera is at rest once the ray it gives no longer moves.
  let before200: Ray | null = null;
  await expect
    .poll(async () => {
      const [last, now] = [before200, await postedRay(page)];
      before200 = now;
      return apart(now, last);
    }, { timeout: 30_000, intervals: [200] })
    .toBeLessThan(1e-6);
  const rest = (await report(page)).drawnLensDeg ?? Number.NaN;
  expect(rest).toBeCloseTo(numbers("camera/follow.json")["lens_vertical_fov_deg"] ?? Number.NaN, 6);
  type Kept = { __lens: { deg: number; ray: Ray | null }[]; __ray: Ray | null; __shambleReport(): Report };
  await page.evaluate(() => {
    const kept = window as unknown as Kept;
    kept.__lens = [];
    const sample = (): void => {
      kept.__lens.push({ deg: kept.__shambleReport().drawnLensDeg ?? 0, ray: kept.__ray });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  const shot = (await report(page)).shots.drawn;
  await page.mouse.down();
  await expect.poll(async () => (await report(page)).shots.drawn, { timeout: 30_000 }).toBeGreaterThanOrEqual(shot + 3);
  await page.mouse.up();
  await expect.poll(async () => (await report(page)).drawnLensDeg, { timeout: 30_000 }).toBeCloseTo(rest, 6);
  const frames = await page.evaluate(() => (window as unknown as Kept).__lens);
  const widest = Math.max(...frames.map((frame) => frame.deg)) / rest - 1;
  // One shot is 5 x 0.68 of 52 degrees; the most is 7 of 52 (shot/feel.json).
  expect([widest > (4.9 * 0.68) / 52, widest < 7.01 / 52], `the widest: ${widest}`).toEqual([true, true]);
  expect(Math.max(...frames.map(({ ray }) => apart(ray, frames[0]?.ray ?? null)))).toBeLessThan(1e-5);

  // Reset: the content's gun, in the panel, in the copied text and in the match.
  await panels(page, true);
  await panel.getByRole("button", { name: "Reset" }).dispatchEvent("click");
  await expect.poll(tuned).toBe("");
  await expect(readout).not.toContainText("tuned live");
  expect(await copied()).toEqual(start());
  const again = await gaps(page, 9);
  expect(again.every((gap) => gap === Math.floor(pace) || gap === Math.ceil(pace)), again.join(" ")).toBe(true);
  const end = await report(page);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
  console.log(`the gun panel: the SMG's gaps ${own.join(" ")} ticks, 0.2 s gives 6 each, Reset ${again.join(" ")}; a kick of 5 widened the view by ${(widest * 100).toFixed(1)} %`);
});

test("Q turns the panel to the gun he takes up: each gun keeps what was tuned on it, Reset is for the one shown, Copy values gives both", async ({ page, context }) => {
  test.setTimeout(120_000);
  const { panel, shows, readout, type, copied, tuned } = await opened(page, context);
  const title = panel.locator("h2");
  const swap = async (id: string): Promise<void> => {
    await page.keyboard.press("KeyQ");
    await expect(title).toHaveText(`Gun: ${id}`);
  };
  /**
   * From the rifle to the SMG, fire held until that shoots, and Q with fire still held: the ticks from the one that brought
   * the rifle back to its first shot, and how far each gun's shots widened the picture meanwhile. Fire is down before the
   * swap, so a slow picture changes no tick; the kick is drawn a frame after its shot, so it is waited for.
   */
  const lens = numbers("camera/follow.json")["lens_vertical_fov_deg"] ?? Number.NaN;
  const wait = async (): Promise<{ after: number; smg: number; rifle: number }> => {
    await swap("smg");
    await panels(page, false);
    await page.mouse.move(AT.x, AT.y);
    const from = (await ticks(page)).at(-1);
    if (from === undefined) throw new Error("no tick was kept");
    await page.mouse.down();
    await expect.poll(async () => (await report(page)).shots.taken, { timeout: 30_000, intervals: [50] }).toBeGreaterThan(from.taken);
    await page.keyboard.press("KeyQ");
    await expect.poll(async () => ((his) => his.gunName === "rifle" && his.reload.rounds === 0)(await report(page)), { message: "the rifle's one round is shot", timeout: 30_000, intervals: [50] }).toBe(true);
    await page.mouse.up();
    let kept = await ticks(page, from.tick);
    const widest = (id: string): number => Math.max(...kept.filter((sample) => sample.gunName === id).map((sample) => sample.lens)) / lens - 1;
    const kicked = async (): Promise<number> => {
      kept = await ticks(page, from.tick);
      return widest("rifle");
    };
    await expect.poll(kicked, { message: "the rifle's kick is drawn", timeout: 30_000 }).toBeGreaterThan(0.001);
    const back = kept.findIndex((sample) => sample.gunName === "rifle");
    const shot = kept.find((sample, at) => at > back && sample.taken > (kept[at - 1]?.taken ?? 0));
    await panels(page, true);
    return { after: (shot?.tick ?? Number.NaN) - (kept[back]?.tick ?? Number.NaN), smg: widest("smg"), rifle: widest("rifle") };
  };

  await panels(page, true);
  await expect(title).toHaveText("Gun: smg");
  await type("sprint_to_fire_delay_s", "0.4");
  await expect.poll(tuned).toBe("smg");
  // Q, and before the panel has turned a click on a value and a number typed over it: that number is still the SMG's.
  await shows("spread_rest_rad").evaluate((value: HTMLElement) => {
    for (const type of ["keydown", "keyup"]) document.body.dispatchEvent(new KeyboardEvent(type, { code: "KeyQ", bubbles: true }));
    value.click();
    const box = value.parentElement?.querySelector<HTMLInputElement>("input.typed");
    if (box) box.value = "0.02";
  });
  // The rifle's own numbers; its reload, not the time between two shots, sets its pace.
  await expect(title).toHaveText("Gun: rifle");
  await expect(panel.locator("input.typed")).toHaveCount(0);
  await expect(shows("sprint_to_fire_delay_s")).toHaveText("0.25");
  await expect(shows("spread_rest_rad")).toHaveText("0.022");
  await expect(panel.locator(".row").first()).toContainText("reload decides");
  await type("sprint_to_fire_delay_s", "1");
  await type("recoil_view_kick", "10");
  await expect.poll(tuned).toBe("smg, rifle");
  await expect(readout).toContainText("tuned live: smg, rifle");
  const both = { ...start(), "smg.sprint_to_fire_delay_s": 0.4, "smg.spread_rest_rad": 0.02 };
  expect(await copied()).toEqual({ ...both, "rifle.sprint_to_fire_delay_s": 1, "rifle.recoil_view_kick": 10 });
  // The match plays it: one second, and the tick that sets it. After Reset the content's 0.25 s, with a round loaded again.
  const live = await wait();
  await panel.getByRole("button", { name: "Reset" }).dispatchEvent("click");
  await expect.poll(tuned).toBe("smg");
  await expect(shows("sprint_to_fire_delay_s")).toHaveText("0.25");
  await expect.poll(async () => (await report(page)).reload.rounds, { message: "the rifle has loaded", timeout: 30_000 }).toBe(1);
  const own = await wait();
  expect([live.after, own.after]).toEqual([31, 9]);
  // The kick is the rifle's alone: 10 x 0.68 of 52 degrees and then its own 2, on its way back by the tick that reads it,
  // but still past the most its own 2 could give.
  expect([live.smg, own.smg].every((wide) => Math.abs(wide) < 1e-6), `the SMG's shots widened by ${live.smg} and ${own.smg}`).toBe(true);
  expect([live.rifle > 0.03, live.rifle < 0.132, own.rifle < 0.027], `the rifle's by ${live.rifle} and ${own.rifle}`).toEqual([true, true, true]);
  // The SMG's number is still his.
  await swap("smg");
  await expect(shows("sprint_to_fire_delay_s")).toHaveText("0.40");
  await expect(panel.locator(".row").first()).toContainText("833 a minute");
  expect(await copied()).toEqual(both);
  const end = await report(page);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
});
