// The paced replay, in Chromium (change-set 4c-2, step 6b; ADR 0004's mark PM-0004-28: nothing of the picture reaches
// the simulation). The development page's "Replay lane-walk" button hands the committed lane recording to the real
// Worker, which runs its first 300 steps in the match's place at live pace (10 seconds) while the page draws on and
// posts its own input every frame. The Worker holds every step's shared hash to the recording's hashes file and
// tells the first that differs. Three runs: the camera still; the camera turned by the mouse all through; and the
// page held to about four frames a second. Each must say "equal". What the test reads is the Worker's verdict and
// the page's own numbers, never the Worker's statistics, which stand still during a replay.
//
// The first run also holds the sights to a replay (4d's aim line): the right button pressed on the picture while the
// recording is replayed is the page's own aim, and no sights' line is drawn over the recording's soldier, who is no
// one's cursor to turn. The same press at the same place draws the line in the live match, on a page load before.
//
// A folder of its own: the firefox project runs tests/replay/ and tests/rules/ alone, and this spec draws.
import { expect, type Page, test } from "@playwright/test";
import { builtText, drawn as untilFrame, needsBuild, type Report, report, running } from "../skeleton/report.ts";

test.beforeAll(() => void needsBuild());
// A small picture, as the camera panel's spec has it: the software renderer draws it several times as fast.
test.use({ viewport: { width: 640, height: 400 } });

const STEPS = 300;
type Verdict = Exclude<Report["replay"], string>;

/** Opens the page, waits for the live match, and asks for the replay of the recording's first 300 steps. */
async function ask(page: Page): Promise<Report> {
  await page.goto(`/?replay-steps=${STEPS}`);
  await running(page);
  const live = await report(page);
  expect([live.replay, live.errors]).toEqual(["none", 0]);
  await page.getByRole("button", { name: "Replay lane-walk" }).click();
  await expect.poll(async () => (await report(page)).replay, { message: "the replay runs", timeout: 30_000 }).toBe("running");
  return report(page);
}

/** Waits for the Worker's verdict and holds what every run must show: all 300 steps, every hash the file's own. */
async function verdict(page: Page): Promise<{ verdict: Verdict; end: Report }> {
  await expect.poll(async () => typeof (await report(page)).replay, { message: "the replay's verdict", timeout: 60_000, intervals: [250] }).toBe("object");
  const end = await report(page);
  if (typeof end.replay === "string") throw new Error("the replay gave no verdict");
  expect(end.replay.firstDifference, "the first step whose shared hash was not the recording's").toBeNull();
  expect(end.replay.steps).toBe(STEPS);
  // The page went on posting its input every frame, and the Worker used none of it.
  expect(end.replay.ignoredPosts).toBeGreaterThan(0);
  // The replayed match's own tick: the recording's 300th step. Nothing was refused, nothing failed, no notice.
  expect([end.tick, end.errors, end.messages.refused]).toEqual([STEPS, 0, 0]);
  await expect(page.locator("#notice")).toBeHidden();
  // The page's own press tally and post checks rested: a recording's echo is not this page's.
  expect([end.presses.echoed, end.olderPosts, end.wrongKeys]).toEqual([0, 0, 0]);
  return { verdict: end.replay, end };
}

/** The cursor onto the picture, below the readout (in a window this small the readout lies over the picture's middle). */
async function ontoPicture(page: Page, at: { x: number; y: number }): Promise<void> {
  await page.mouse.move(at.x, at.y);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
}

test("the camera still: the replay's hashes are the recording's, whatever the page draws from its own generators; and the page's own aim draws no sights' line over the recording", async ({ page }) => {
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  // The control for the aim below, on a page load of its own (the replay's load starts the page's tallies anew): in
  // the live match the right button pressed at this place draws the sights' line, and its release takes it away.
  const below = { x: size.width / 2, y: size.height - 80 };
  await page.goto(`/?replay-steps=${STEPS}`);
  await running(page, 30);
  await ontoPicture(page, below);
  await expect.poll(async () => (await report(page)).drawnOwnTurn, { message: "his figure is drawn in the live match" }).not.toBeNull();
  expect((await report(page)).drawnSegments).toBe(0);
  await page.mouse.down({ button: "right" });
  await expect.poll(async () => (await report(page)).drawnSegments, { message: "in the live match the press draws the sights' line" }).toBeGreaterThan(0);
  await page.mouse.up({ button: "right" });
  await expect.poll(async () => (await report(page)).drawnSegments, { message: "the release takes the line away" }).toBe(0);

  await page.mouse.move(size.width / 2, size.height / 2);
  const started = await ask(page);
  // The same press at the same place while the recording is replayed. The page takes it as its own aim (one press
  // made) and draws on, the recording's soldier among what it draws; and after three more frames no segment is drawn.
  await ontoPicture(page, below);
  const before = await report(page);
  await page.mouse.down({ button: "right" });
  await untilFrame(page, before.frames + 3);
  const aimed = await report(page);
  expect([aimed.replay, aimed.presses.made - before.presses.made, aimed.drawnSegments]).toEqual(["running", 1, 0]);
  expect(aimed.drawnOwnTurn, "the recording's soldier is drawn").not.toBeNull();
  await page.mouse.up({ button: "right" });
  // The control: the page draws from its own random generators all through. The simulation has its own, seeded by
  // the recording, and nothing of the page's reaches it.
  const drawn = await page.evaluate(async () => {
    let draws = 0;
    for (let round = 0; round < 20; round += 1) {
      for (let i = 0; i < 1000; i += 1) draws += Math.random() < 2 ? 1 : 0;
      crypto.getRandomValues(new Uint8Array(64));
      await new Promise((done) => setTimeout(done, 50));
    }
    return draws;
  });
  expect(drawn).toBe(20_000);
  const { verdict: told, end } = await verdict(page);
  // The camera never turned: the same turn as before the replay, to the bit.
  expect(end.cameraYaw).toBe(started.cameraYaw);
  // He walked the lane while the page showed it: the recording's soldier, far from where the live one stood.
  expect(end.soldier).not.toBeNull();
  console.log(`still: ${told.steps} steps equal, ${told.ignoredPosts} posts ignored, ${end.frames - started.frames} frames drawn meanwhile`);
});

test("the camera turned by the mouse all through: the hashes are still the recording's", async ({ page }) => {
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  const perPixel = (JSON.parse(builtText("camera/follow.json")) as Record<string, number>)["camera_turn_rad_per_px"] ?? 0;
  expect(perPixel).toBeGreaterThan(0);
  // The press must land on the picture. In a window this small the readout lies over the picture's middle, so the
  // drag is made below it; and the test says so by name if the page ever puts something else there.
  const [middleX, middleY] = [size.width / 2, size.height - 80];
  const started = await ask(page);
  // The click on the button left the mouse there: it goes to the picture before the middle button goes down.
  await page.mouse.move(middleX, middleY);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [middleX, middleY])).toBe("view");
  // The middle button held on the picture turns the camera (his TURN-NOW (a)); the drag goes 200 pixels to one side
  // and back, leg after leg, until the verdict is there. Each leg turns the camera, the keys' move and the cursor's
  // ray the page posts: a live ray every frame, which a replay that took it would show at once.
  const LEG = 200;
  let farthest = 0;
  let legs = 0;
  await page.mouse.down({ button: "middle" });
  while (typeof (await report(page)).replay !== "object") {
    await page.mouse.move(middleX + (legs % 2 === 0 ? LEG : 0), middleY, { steps: 10 });
    legs += 1;
    // The camera eases toward the turn the drag asked for: the farthest it stood from where it started is kept.
    for (let look = 0; look < 4; look += 1) {
      farthest = Math.max(farthest, Math.abs((await report(page)).cameraYaw - started.cameraYaw));
      await page.waitForTimeout(100);
    }
    if (legs > 200) throw new Error("the replay gave no verdict in 200 legs of the drag");
  }
  await page.mouse.up({ button: "middle" });
  const { verdict: told } = await verdict(page);
  // The orbit really happened: the camera stood at least half a leg's turn away from its start (a whole leg is
  // 200 pixels times the camera table's turn per pixel).
  expect(legs).toBeGreaterThan(1);
  expect(farthest).toBeGreaterThanOrEqual((perPixel * LEG) / 2);
  console.log(`orbit: ${told.steps} steps equal, ${told.ignoredPosts} posts ignored, ${legs} legs of ${LEG} px, the camera up to ${farthest.toFixed(2)} rad from its start`);
});

test("the page held to about four frames a second: the hashes are still the recording's", async ({ page }) => {
  // No page code: an init script makes every requestAnimationFrame request wait a quarter of a second from when it
  // was asked, so the picture's loop draws at most four times a second while the Worker ticks thirty. The wait is
  // per request on purpose: with one shared "since the last one ran" time, the picture's loop would take every
  // turn and every other user of the frame callback would starve, Playwright's own waitForFunction among them.
  await page.addInitScript(() => {
    const real = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      const asked = performance.now();
      const tick = (now: number): void => {
        if (performance.now() - asked >= 250) callback(now);
        else real(tick);
      };
      return real(tick);
    };
  });
  const started = await ask(page);
  const startedAt = Date.now();
  const { verdict: told, end } = await verdict(page);
  // The thinning really happened, read from the page's own counts over the replay: few frames, many blocks a frame.
  const frames = end.frames - started.frames;
  const blocks = end.blocks - started.blocks;
  const seconds = (Date.now() - startedAt) / 1000;
  expect(frames).toBeGreaterThan(0);
  expect(frames / seconds).toBeLessThanOrEqual(4.5);
  expect(blocks / frames).toBeGreaterThanOrEqual(6);
  expect(end.fps).toBeLessThanOrEqual(4.5);
  console.log(`thinned: ${told.steps} steps equal, ${told.ignoredPosts} posts ignored, ${frames} frames and ${blocks} blocks in ${seconds.toFixed(1)} s (${(blocks / frames).toFixed(1)} blocks a frame)`);
});
