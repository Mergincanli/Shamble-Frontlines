// The magazine and the reload in Chromium: the fire button held empties his gun, which loads by itself; R loads one that
// is not full; R again inside the marked band ends the reload at once, and outside it does nothing but use the try up;
// Ctrl+R stays the browser's. Q changes to the rifle, with its own rounds and band, and a swap ends a reload. The counter and the bar are read in every drawn frame beside the newest block's numbers.
import { expect, type Page, test } from "@playwright/test";
import { builtText, needsBuild, type Report, report, running } from "./report.ts";

test.beforeAll(() => void needsBuild());
test.use({ viewport: { width: 640, height: 400 } });

/** One drawn frame: the newest block's rounds and rest, the shots so far, and what the page shows of them. */
interface Frame {
  rounds: number;
  rest: number;
  taken: number;
  count: string;
  bar: { left: number; top: number; fill: number; tried: boolean } | null;
}
type Sampled = { __frames: Frame[]; __pressAt: number | null; __ahead: number; __pressed: { tick: number; fill: number } | null; __shambleReport(): Report };

const frames = (page: Page): Promise<Frame[]> => page.evaluate(() => (window as unknown as Sampled).__frames.splice(0));

/** Waits until the report's reload row reads as `done` says. */
async function reload(page: Page, done: (row: Report["reload"]) => boolean, what: string): Promise<Report["reload"]> {
  await expect.poll(async () => done((await report(page)).reload), { message: what, timeout: 30_000, intervals: [50] }).toBe(true);
  return (await report(page)).reload;
}

test("held fire empties the gun, which loads by itself; R loads it, R in the band ends that at once, R too early uses the try up, Ctrl+R is the browser's; Q brings the rifle and its own reload", async ({ page }) => {
  test.setTimeout(120_000);
  const gun = JSON.parse(builtText("weapons/smg.json")) as Record<string, number>;
  const [magazine = 0, seconds = 0, start = 0, wide = 0] = ["magazine", "reload_time_s", "active_reload_window_start_pct", "active_reload_window_width_pct"].map((name) => gun[name]);
  const units = seconds * 3000;
  await page.goto("/");
  await running(page, 30);
  const at = { x: 320, y: 320 };
  await page.mouse.move(at.x, at.y);
  // Every frame from here on, right after the page drew it. While `__pressAt` is a share of the bar, the first frame that
  // shows at least that much presses R, as a hand that sees the bar does, and lets it go in the next frame. `__ahead` is
  // how many frames early: half a frame for the press that must hit, or a slow machine's next frame may lie past the band.
  await page.evaluate(() => {
    const kept = window as unknown as Sampled;
    Object.assign(kept, { __frames: [], __pressAt: null, __ahead: 0, __pressed: null });
    let last: number | null = null;
    const [count, bar, band, fill] = ["#ammo b", "#reload", "#reload .band", "#reload .fill"].map((name) => document.querySelector<HTMLElement>(name));
    const key = (type: string): boolean => window.dispatchEvent(new KeyboardEvent(type, { code: "KeyR" }));
    const sample = (): void => {
      const { reload: his, shots, tick } = kept.__shambleReport();
      const box = bar?.getBoundingClientRect();
      const shown = bar?.hidden === false && box !== undefined ? { left: box.left, top: box.top, fill: Number.parseFloat(fill?.style.width ?? ""), tried: band?.classList.contains("tried") ?? false } : null;
      kept.__frames.push({ rounds: his.rounds, rest: his.rest, taken: shots.taken, count: count?.textContent ?? "", bar: shown });
      if (kept.__pressed !== null) key("keyup");
      const step = shown === null || last === null ? 0 : shown.fill - last;
      last = shown?.fill ?? null;
      if (kept.__pressAt !== null && shown !== null && shown.fill + step * kept.__ahead >= kept.__pressAt) {
        kept.__pressed = { tick, fill: shown.fill };
        kept.__pressAt = null;
        key("keydown");
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });

  // The button held: a magazine of shots, then the reload by itself.
  await page.mouse.down();
  await reload(page, (row) => row.began === 1, "the last shot starts the reload");
  await page.mouse.up();
  let row = await reload(page, (now) => now.ended === 1, "it runs out");
  expect(row).toMatchObject({ rounds: magazine, rest: 0, began: 1, ended: 1, hits: 0 });
  const seen = await frames(page);
  // In every frame the counter is the block's rounds, and the bar stands exactly while a reload runs, filled as far as
  // it is, in the middle below the cursor.
  for (const frame of seen) {
    expect(frame.count).toBe(`${frame.rounds}`);
    expect(frame.bar !== null).toBe(frame.rest > 0);
    if (frame.bar === null) continue;
    expect(frame.bar.fill).toBeCloseTo(100 - (100 * frame.rest) / units, 3);
    expect([Math.abs(frame.bar.left + 61 - at.x) <= 1, frame.bar.top > at.y + 10, frame.bar.tried]).toEqual([true, true, false]);
  }
  const loading = seen.filter((frame) => frame.bar !== null);
  expect(loading.length).toBeGreaterThan(5);
  // The whole magazine left before it, one round a shot, and none in it.
  expect(new Set(loading.map((frame) => `${frame.rounds} after ${frame.taken}`))).toEqual(new Set([`0 after ${magazine}`]));

  // R on a full gun does nothing. After one shot it loads; the press at the first frame that shows the band hits it.
  await page.keyboard.press("KeyR");
  await page.mouse.click(at.x, at.y);
  row = await reload(page, (now) => now.rounds === magazine - 1, "one shot");
  expect(row.began).toBe(1);
  await page.evaluate((share) => Object.assign(window, { __ahead: 0.5, __pressAt: share }), start);
  await page.keyboard.press("KeyR");
  row = await reload(page, (now) => now.rest === 0 && now.rounds === magazine, "the band is hit");
  expect(row).toMatchObject({ began: 2, ended: 1, hits: 1 });
  const pressed = await page.evaluate(() => (window as unknown as Sampled).__pressed);
  // The tick that judged it took its own 100 units off first.
  const judged = 100 - (100 * (row.hitWith - 100)) / units;
  const shown = pressed?.fill ?? Number.NaN;
  expect([judged >= start, judged < start + wide, judged >= shown]).toEqual([true, true, true]);

  // Too early: the band goes dark, and a press inside it does nothing any more; the reload runs its whole time.
  await page.mouse.click(at.x, at.y);
  await reload(page, (now) => now.rounds === magazine - 1, "another shot");
  await frames(page);
  await page.keyboard.press("KeyR");
  await reload(page, (now) => now.began === 3, "R starts the third reload");
  await page.keyboard.press("KeyR");
  await page.evaluate((share) => Object.assign(window, { __ahead: 0, __pressed: null, __pressAt: share }), start);
  row = await reload(page, (now) => now.rest === 0, "the reload runs out");
  expect(row).toMatchObject({ began: 3, ended: 2, hits: 1 });
  const again = (await page.evaluate(() => (window as unknown as Sampled).__pressed))?.fill ?? Number.NaN;
  expect([again >= start, again < start + wide]).toEqual([true, true]);
  expect((await frames(page)).filter((frame) => frame.bar !== null).at(-1)?.bar?.tried).toBe(true);

  // Ctrl+R is no reload, and the page leaves it to the browser.
  await page.mouse.click(at.x, at.y);
  await reload(page, (now) => now.rounds === magazine - 1, "a last shot");
  await page.evaluate(() => window.addEventListener("keydown", (event) => document.body.setAttribute("data-taken", `${event.code} ${event.defaultPrevented}`)));
  const before = await report(page);
  await page.keyboard.press("Control+KeyR");
  await expect.poll(async () => (await report(page)).tick).toBeGreaterThan(before.tick + 10);
  expect(await page.evaluate(() => document.body.getAttribute("data-taken"))).toBe("KeyR false");
  const after = await report(page);
  expect([after.reload.began, after.presses.made - before.presses.made]).toEqual([3, 0]);
  await expect(page.locator("#overlay pre")).toContainText(`last wait: none yet · ${magazine - 1} rounds · reloads: 3 (1 hit)`);

  // Q: the rifle, full, under its own name; that is no reload. Its one shot starts one by itself, and R in its band hits it.
  const rifle = JSON.parse(builtText("weapons/rifle.json")) as Record<string, number>;
  await page.evaluate((share) => Object.assign(window, { __ahead: 0.5, __pressed: null, __pressAt: share }), rifle["active_reload_window_start_pct"]);
  await page.keyboard.press("KeyQ");
  await expect(page.locator("#ammo")).toHaveText(`rifle${rifle["magazine"]} / ${rifle["magazine"]}`);
  await expect(page.locator("#overlay pre")).toContainText("gun: rifle ready");
  expect((await report(page)).reload).toMatchObject({ rounds: rifle["magazine"], rest: 0, began: 3, ended: 2, hits: 1 });
  await page.mouse.click(at.x, at.y);
  row = await reload(page, (now) => now.rest === 0 && now.hits === 2, "the rifle's band is hit");
  expect(row).toMatchObject({ rounds: rifle["magazine"], began: 4, ended: 2 });
  // Q in its next reload: the SMG as he left it, no bar, and nothing counted. Q again: the empty rifle loads from the start.
  await page.mouse.click(at.x, at.y);
  await reload(page, (now) => now.began === 5, "the second shot starts a reload");
  await page.keyboard.press("KeyQ");
  await expect(page.locator("#ammo")).toHaveText(`smg${magazine - 1} / ${magazine}`);
  await expect(page.locator("#reload")).toBeHidden();
  expect((await report(page)).reload).toMatchObject({ rounds: magazine - 1, rest: 0, began: 5, ended: 2, hits: 2 });
  await page.keyboard.press("KeyQ");
  row = await reload(page, (now) => now.began === 6, "the empty rifle loads again");
  expect(row.rest).toBeGreaterThan((rifle["reload_time_s"] ?? Number.NaN) * 1500);
  expect(await page.locator("#reload .band").evaluate((band) => band.style.left)).toBe(`${rifle["active_reload_window_start_pct"]}%`);
  const end = await report(page);
  expect([end.errors, end.messages.refused, end.presses.lost ?? 0, end.presses.doubled ?? 0]).toEqual([0, 0, 0, 0]);
  console.log(`the band: pressed at a bar shown ${shown.toFixed(1)} % full, judged at ${judged.toFixed(1)} %: ${(((judged - shown) * units) / 10_000).toFixed(0)} ticks later, at ${after.fps.toFixed(0)} frames a second; ${after.reload.clicks} clicks heard`);
});
