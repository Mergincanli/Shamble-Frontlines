// The page's own soldier, in Chromium (change-set 4c, step 4): the cursor's ray becomes the aim the server holds, W
// walks him away from the camera, and a window that loses the focus lets W go (3B-BLUR-TEST). A short spec of its
// own: the 10,000-frame run with the mouse moving (T2-16, the page half of ADR 0002's mark PM-0002-14) is step 7's,
// whole, once the Chromium job's time allows it; nothing here stands in for it.
import { expect, test } from "@playwright/test";
import { builtText, middleMeets, needsBuild, type Point, report, running, type Soldier, soldier } from "./report.ts";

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
