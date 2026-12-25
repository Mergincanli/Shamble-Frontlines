// The aim travels in the page's one message (T2-16: the page half of ADR 0002's mark PM-0002-14; change-set 4c-2,
// step 7): over 10,000 drawn frames with the mouse moving, every frame posts once, every post carries the cursor's
// ray as six finite numbers, the page sends the Worker no other kind of message than its start and its report
// requests, the match never fails, and the aim the server holds follows the cursor from side to side all through.
// The mark's Worker half (the Worker counts the kinds it receives) is ADR 0002's own run.
//
// A run of its own, like presses.spec.ts's. The picture is 160 x 100 so that the software renderer keeps the
// display's pace; the frames are all drawn and all posted, none skipped. This file starts its browser with two
// switches that lift Chromium's own frame-rate limit, so that the 10,000 frames take about half the time where the
// machine can draw faster than a display (the advisor agent's ruling of 2026-12-01 on "never cut or thin a test":
// the mark counts posts, not seconds); where the switches change nothing the run is the display's pace and still
// whole. A run under 50 frames a second after its first 1,000 frames is refused by name: the 10,000 and the 50 are
// never lowered to make it pass.
import { expect, test } from "@playwright/test";
import { builtText, middleMeets, needsBuild, type Point, report, running, type Soldier, soldier } from "./report.ts";

const FRAMES = 10_000;
const LEAST_PACE = 50;
const SETTLE_FRAMES = 1_000;

test.beforeAll(() => void needsBuild());
// The program is the one the project's own settings name (playwright.config.ts): launch options given here replace
// the project's, they are not added to them.
const program = process.env["SHAMBLE_CHROMIUM"];
test.use({
  viewport: { width: 160, height: 100 },
  launchOptions: { ...(program === undefined ? {} : { executablePath: program }), args: ["--disable-frame-rate-limit", "--disable-gpu-vsync"] },
});

interface Posts {
  input: number;
  finite: number;
  aimed: number;
  kinds: string[];
}

test("10,000 frames with the mouse moving: every frame posts once with a finite ray, no other kind of message goes to the Worker, the match never fails and the aim follows the cursor's side", async ({ page }) => {
  test.setTimeout(240_000);
  // In the page before its own code runs: every message the page gives its Worker is counted by its kind, and an
  // input's ray by whether its six numbers are finite and whether it points anywhere; then it goes on unchanged.
  await page.addInitScript(() => {
    const count: Posts = { input: 0, finite: 0, aimed: 0, kinds: [] };
    (window as unknown as { __posts: Posts }).__posts = count;
    const send = Worker.prototype.postMessage as (this: Worker, message: unknown, transfer: Transferable[]) => void;
    Worker.prototype.postMessage = function (this: Worker, message: unknown, transfer?: unknown): void {
      const post = message as { type?: unknown; ox: number; oy: number; oz: number; dx: number; dy: number; dz: number };
      if (post.type === "input") {
        count.input += 1;
        if ([post.ox, post.oy, post.oz, post.dx, post.dy, post.dz].every(Number.isFinite)) count.finite += 1;
        if (post.dx !== 0 || post.dy !== 0 || post.dz !== 0) count.aimed += 1;
      } else if (!count.kinds.includes(String(post.type))) count.kinds.push(String(post.type));
      send.call(this, message, Array.isArray(transfer) ? (transfer as Transferable[]) : []);
    };
  });
  await page.goto("/");
  await running(page);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  const camera = JSON.parse(builtText("camera/follow.json")) as Record<string, number>;
  const floor = (JSON.parse(builtText("maps/test-scene.json")) as { bounds: { min: Point } }).bounds.min[1];
  const yaw = ((camera["turn_deg"] ?? 0) * Math.PI) / 180;
  const right: [number, number] = [Math.cos(yaw), -Math.sin(yaw)];
  // The cursor in the picture's middle: the camera rests, and the aim is where its middle ray meets the floor.
  const middle = { x: size.width / 2, y: size.height / 2 };
  await page.mouse.move(middle.x, middle.y);
  const rest = await soldier(page, (own) => own.aim !== null && own.speed === 0 && own.grounded, "the soldier stands and holds an aim");
  const meets = middleMeets(camera, rest, floor);
  /** How far to the right of the picture's middle the aim lies, across the camera's view, in metres. */
  const aside = (own: Soldier): number => (own.aim === null ? 0 : (own.aim[0] - meets[0]) * right[0] + (own.aim[2] - meets[2]) * right[1]);
  // The cursor swings from side to side inside the dead zone (a quarter of the width each way), so the camera stays
  // where it is and the aim alone moves.
  const reach = size.width / 4;
  expect(reach / (size.width / 2)).toBeLessThan(camera["dead_zone_x"] ?? 0);

  // The count starts here, with the cursor in the picture: from now on every frame's post is counted.
  await page.evaluate(() => {
    const count = (window as unknown as { __posts: Posts }).__posts;
    count.input = 0;
    count.finite = 0;
    count.aimed = 0;
  });
  const first = await report(page);
  const started = Date.now();
  let last = first;
  let settled: { at: number; frames: number } | null = null;
  let step = 0;
  const sides = { right: 0, left: 0, farthest: 0 };
  while (last.frames - first.frames < FRAMES) {
    await page.mouse.move(middle.x + reach * Math.sin(step / 25), middle.y);
    step += 1;
    if (step % 250 !== 0) {
      await page.waitForTimeout(2);
      continue;
    }
    // Every 250th move the cursor stops at one side, the right and the left in turn, and the aim the server holds
    // is asked for: it has followed the cursor to that side.
    const toRight = (step / 250) % 2 === 1;
    await page.mouse.move(middle.x + (toRight ? reach : -reach), middle.y);
    const there = await soldier(page, (own) => (toRight ? aside(own) > 1 : aside(own) < -1), `the aim follows the cursor to the ${toRight ? "right" : "left"} (move ${step})`);
    sides[toRight ? "right" : "left"] += 1;
    sides.farthest = Math.max(sides.farthest, Math.abs(aside(there)));
    last = await report(page);
    if (settled === null && last.frames - first.frames >= SETTLE_FRAMES) settled = { at: Date.now(), frames: last.frames };
    // A page that cannot keep the pace is refused here, by name, and not at the test's own limit.
    if (settled !== null && (Date.now() - settled.at) / 1000 > (FRAMES - SETTLE_FRAMES) / LEAST_PACE) {
      throw new Error(`refused: under ${LEAST_PACE} frames a second after the first ${SETTLE_FRAMES} frames (${last.frames - settled.frames} frames in ${((Date.now() - settled.at) / 1000).toFixed(1)} s); the ${FRAMES} frames and the ${LEAST_PACE} are not lowered`);
    }
  }
  const seconds = (Date.now() - started) / 1000;
  if (settled === null) throw new Error(`the run ended before its first ${SETTLE_FRAMES} frames were read`);
  const pace = (last.frames - settled.frames) / ((Date.now() - settled.at) / 1000);
  const end = await report(page);
  const posts = await page.evaluate(() => (window as unknown as { __posts: Posts }).__posts);
  const frames = last.frames - first.frames;
  console.log(
    `T2-16: ${frames} frames and ${last.posts - first.posts} posts in ${seconds.toFixed(1)} s, ${pace.toFixed(1)} frames a second after the first ${SETTLE_FRAMES} ` +
      `(${pace > 75 ? "above a display's 60: Chromium took the two switches" : "a display's pace: the switches changed nothing here"}); ` +
      `${posts.input} inputs counted, ${posts.finite} with six finite ray numbers, ${posts.aimed} with a direction; other kinds: ${[...posts.kinds].sort().join(", ")}; ` +
      `the aim followed the cursor ${sides.right} times to the right and ${sides.left} to the left, up to ${sides.farthest.toFixed(2)} m; ${step} mouse moves; drops ${end.worker?.drops}`,
  );
  expect(pace, `refused: under ${LEAST_PACE} frames a second after the first ${SETTLE_FRAMES} frames`).toBeGreaterThanOrEqual(LEAST_PACE);
  // Every frame posted once: the page's own two counts moved together, and by 10,000 or more.
  expect(frames).toBeGreaterThanOrEqual(FRAMES);
  expect(last.posts - first.posts).toBe(frames);
  // Every post counted on its way to the Worker carried the cursor's ray: six finite numbers, and a direction.
  expect(posts.input).toBeGreaterThanOrEqual(FRAMES);
  expect([posts.finite, posts.aimed]).toEqual([posts.input, posts.input]);
  // No other kind of message went to the Worker than the match's start and the readout's report requests: the aim
  // has no message of its own.
  expect([...posts.kinds].sort()).toEqual(["report-request", "start"]);
  // The aim followed the cursor all through, to both sides.
  expect(Math.min(sides.right, sides.left)).toBeGreaterThanOrEqual(5);
  // The match never failed: no error, no refused message, no notice, and it still runs.
  expect([end.errors, end.messages.refused]).toEqual([0, 0]);
  await expect(page.locator("#notice")).toBeHidden();
  expect(end.tick).toBeGreaterThan(first.tick);
});
