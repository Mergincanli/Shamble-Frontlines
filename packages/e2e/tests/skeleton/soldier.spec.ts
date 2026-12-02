// The page's own soldier, in Chromium (change-set 4c, step 4): the cursor's ray becomes the aim the server holds, W
// walks him away from the camera, and a window that loses the focus lets W go (3B-BLUR-TEST). Since change-set
// 4c-2's step 7 also the hidden tab with him walking (his RESUME-FLASH (b)). The 10,000-frame run with the mouse
// moving (T2-16, the page half of ADR 0002's mark PM-0002-14) is aim-posts.spec.ts, whole; nothing here stands in
// for it.
import { expect, test } from "@playwright/test";
import { builtText, middleMeets, needsBuild, type Point, report, running, type Soldier, soldier, ticks, watch } from "./report.ts";

test.beforeAll(() => void needsBuild());

/** The game's own camera table and the floor's height, from the bundle the page was built with. */
function content(): { camera: Record<string, number>; floor: number } {
  const map = JSON.parse(builtText("maps/test-scene.json")) as { bounds: { min: Point } };
  return { camera: JSON.parse(builtText("camera/follow.json")) as Record<string, number>, floor: map.bounds.min[1] };
}

test("the cursor's ray becomes the aim the server holds, W walks him away from the camera, and a window that loses the focus lets W go", async ({ page }) => {
  test.setTimeout(120_000);
  const { camera, floor } = content();
  const yaw = ((camera["turn_deg"] ?? 0) * Math.PI) / 180;
  const forward: [number, number] = [-Math.sin(yaw), -Math.cos(yaw)];
  const right: [number, number] = [Math.cos(yaw), -Math.sin(yaw)];
  await page.goto("/");
  await running(page);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  // The cursor in the picture's middle, inside the dead zone: the camera rests, and its middle ray is the line from
  // the camera through its look point. The aim the block holds is where that line meets the floor.
  await page.mouse.move(size.width / 2, size.height / 2);
  const rest = await soldier(page, (own) => own.aim !== null && own.speed === 0 && own.grounded, "the soldier stands and holds an aim");
  const meets = middleMeets(camera, rest, floor);
  const settled = await soldier(page, (own) => own.aim !== null && Math.hypot(own.aim[0] - meets[0], own.aim[2] - meets[2]) < 0.05, `the aim is where the middle ray meets the floor, near ${meets.join(", ")}`);
  expect(settled.aim?.[1]).toBeCloseTo(floor, 2);
  console.log(`the aim at rest: ${settled.aim?.join(", ")} (the middle ray meets the floor at ${meets.map((part) => part.toFixed(2)).join(", ")})`);

  // The cursor at the picture's right edge, then its left: the aim follows it to that side of the camera's view.
  const aside = (own: Soldier): number => (own.aim === null ? 0 : (own.aim[0] - meets[0]) * right[0] + (own.aim[2] - meets[2]) * right[1]);
  await page.mouse.move(size.width - 2, size.height / 2, { steps: 12 });
  const toRight = await soldier(page, (own) => aside(own) > 2, "the aim follows the cursor to the right");
  await page.mouse.move(2, size.height / 2, { steps: 24 });
  const toLeft = await soldier(page, (own) => aside(own) < -2, "the aim follows the cursor to the left");
  console.log(`the aim with the cursor at the right edge: ${aside(toRight).toFixed(2)} m to the right; at the left edge: ${(-aside(toLeft)).toFixed(2)} m to the left`);
  await page.mouse.move(size.width / 2, size.height / 2, { steps: 12 });

  // W held: he walks away from the camera, whatever its turn.
  const before = await report(page);
  await page.keyboard.down("KeyW");
  const walking = await soldier(page, (own) => own.speed > 3 && (own.x - rest.x) * forward[0] + (own.z - rest.z) * forward[1] > 1, "W walks him away from the camera");
  const sideways = Math.abs((walking.x - rest.x) * right[0] + (walking.z - rest.z) * right[1]);
  expect(sideways).toBeLessThan(0.25);
  // The window loses the focus with W still down: no key-up will come, and the page lets every key go.
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  const stopped = await soldier(page, (own) => own.speed === 0, "he stops when the window loses the focus");
  const after = await report(page);
  expect(after.releases.made - before.releases.made).toBe(1);
  await page.waitForTimeout(500);
  const later = await soldier(page, () => true, "he is still there");
  expect([later.x, later.z, later.speed]).toEqual([stopped.x, stopped.z, 0]);
  await page.keyboard.up("KeyW");
  // The match ran on through all of it: nothing refused, no error, no notice.
  const end = await report(page);
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
  expect(end.posts).toBeGreaterThan(before.posts);
  await expect(page.locator("#notice")).toBeHidden();
  console.log(`he walked ${Math.hypot(stopped.x - rest.x, stopped.z - rest.z).toFixed(2)} m away from the camera and stopped on the blur; ${end.posts} posts, 0 refused`);
});

test.describe("the hidden tab", () => {
  // A small picture: the page draws it several times as fast, so its readings come back sooner.
  test.use({ viewport: { width: 640, height: 400 } });

  // His RESUME-FLASH (b) of 2026-11-29. A headless tab cannot really be hidden, and its frames run on: the page's
  // own handler is driven instead (as skeleton.spec.ts does), and the camera's part of the return (no jump of the
  // view) stays with the camera's own tests (packages/client/src/camera/follow.test.mjs) and his Brave check.
  test("the hidden tab with a soldier walking: he stands still while it is hidden, the key diagram dark; shown again, the match goes on as it stood, the keys let go, and he slows to a stop", async ({ page }) => {
    const movement = JSON.parse(builtText("movement/soldier.json")) as Record<string, number>;
    const setHidden = (hidden: boolean): Promise<void> =>
      page.evaluate((value) => {
        Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
        document.dispatchEvent(new Event("visibilitychange"));
      }, hidden);
    await watch(page);
    await page.goto("/");
    await running(page, 30);
    const size = page.viewportSize();
    if (size === null) throw new Error("the page has no viewport");
    await page.mouse.move(size.width / 2, size.height / 2);
    const hz = (await report(page)).tickHz;
    const walkSpeed = movement["walk_speed_m_per_s"] ?? 0;
    const lit = page.locator("#key-diagram span.lit");
    const rest = await soldier(page, (own) => own.speed === 0 && own.grounded, "the soldier stands");
    const before = await report(page);

    // D held: he walks at his full speed, and D's box is lit from the server's echo.
    await page.keyboard.down("KeyD");
    await soldier(page, (own) => own.speed > walkSpeed - 0.01 && Math.hypot(own.x - rest.x, own.z - rest.z) > 3, "D walks him at his full speed");
    await expect(page.locator("#key-diagram span").nth(3)).toHaveClass("lit");

    // The tab hides with D still down. The key diagram goes dark at once; the match stops where it is: the same
    // tick and the same place a second and a half apart, with the speed he had (the match as it stood, not a
    // soldier brought to rest).
    await setHidden(true);
    await expect(lit).toHaveCount(0);
    await page.waitForTimeout(1000);
    const hidden = await report(page);
    await page.waitForTimeout(1500);
    const still = await report(page);
    expect(still.tick).toBe(hidden.tick);
    expect([still.soldier?.x, still.soldier?.z]).toEqual([hidden.soldier?.x, hidden.soldier?.z]);
    expect(still.soldier?.speed).toBeGreaterThan(walkSpeed - 0.01);
    await expect(lit).toHaveCount(0);
    // The page let D go when it hid: no key-up would have come.
    expect(still.releases.made - before.releases.made).toBe(1);

    // Shown again, D still down on the keyboard: the match goes on from the tick it stopped at, and from its first
    // tick no key is held, so he eases out exactly as a key let go eases him, and stands.
    await setHidden(false);
    const stopped = await soldier(page, (own) => own.speed === 0, "he slows to a stop after the return");
    await page.waitForTimeout(500);
    const kept = await ticks(page, hidden.tick - 10);
    const gaps = kept.flatMap((sample, at) => (at > 0 && sample.tick !== (kept[at - 1]?.tick ?? 0) + 1 ? [sample.tick] : []));
    expect(gaps, "the ticks follow one another across the pause").toEqual([]);
    // No jump of the soldier: from one tick to the next he never moves farther than a tick of his walk.
    const strides = kept.map((sample, at) => (at === 0 ? 0 : Math.hypot(sample.x - (kept[at - 1]?.x ?? 0), sample.z - (kept[at - 1]?.z ?? 0))));
    expect(Math.max(...strides)).toBeLessThanOrEqual(walkSpeed / hz + 1e-4);
    const at = kept.findIndex((sample) => sample.tick === hidden.tick);
    const frozen = kept[at]?.speed ?? Number.NaN;
    expect(frozen).toBeGreaterThan(walkSpeed - 0.01);
    const stopTicks = (movement["stop_time_to_10pct_s"] ?? 0) * hz;
    for (let k = 1; k <= 30; k += 1) expect(kept[at + k]?.speed ?? Number.NaN, `easing out, tick ${k} after the return`).toBeCloseTo(frozen * 10 ** (-k / stopTicks), 2);
    expect(kept.at(-1)?.speed).toBe(0);
    const later = await soldier(page, () => true, "he is still there");
    expect([later.x, later.z, later.speed]).toEqual([stopped.x, stopped.z, 0]);
    await expect(lit).toHaveCount(0);
    await page.keyboard.up("KeyD");
    const end = await report(page);
    expect([end.errors, end.messages.refused, end.pauses, end.worker?.drops]).toEqual([0, 0, 1, 0]);
    console.log(`the hidden tab: stopped at tick ${hidden.tick} with ${frozen.toFixed(3)} m/s; shown again he eased out over ${kept.findIndex((sample, index) => index > at && sample.speed === 0) - at} ticks, his longest stride ${Math.max(...strides).toFixed(4)} m (a tick of his walk: ${(walkSpeed / hz).toFixed(4)} m)`);
  });
});
