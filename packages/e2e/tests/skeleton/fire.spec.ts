// The trigger in Chromium (Shoot's first half): the left mouse button held after a press on the picture is fire. The
// press goes to the local server as any key does and comes back in the block: the key diagram's eighth box lights
// from the echo. Each shot it fires is drawn and sounds (the shot, the first test below); what a player feels of the
// trigger is the sprint. Fire held ends a sprint on the tick and keeps it off, and one short click breaks it for the wait
// after a sprint and the one tick its kept shot leaves on. His gun is read tick by tick from each block's `ready`
// byte, and the readout's gun row, which the page holds from every block, must count the same waits.
import { expect, type Locator, type Page, test } from "@playwright/test";
import { builtText, needsBuild, type Report, report, running, type Soldier, soldier, type TickSample, ticks, watch } from "./report.ts";

test.beforeAll(() => void needsBuild());
// A small picture, as the sights' spec has it: the software renderer draws it several times as fast.
test.use({ viewport: { width: 640, height: 400 } });

/** The aim's and fire's places among the buttons: the key diagram's seventh and eighth boxes. */
const AIM = 6;
const FIRE = 7;
const box = (page: Page, button: number): Locator => page.locator("#key-diagram span").nth(button);
/** A content file's numbers, from the bundle the page was built with. */
const numbers = (name: string): Record<string, number> => JSON.parse(builtText(name)) as Record<string, number>;

/**
 * Opens the page with every tick's soldier kept and puts the cursor on the picture, below the readout. He stands with
 * his gun up. `wait` is the weapon table's wait after a sprint in ticks: a sprinting tick sets the wait and the tick
 * itself, every tick after it takes a tick off, and the gun is up on the first tick that leaves nothing; so the ticks
 * it is down for are the table's seconds in ticks, rounded up (his SMG's 0.15 s at 30 ticks a second: five).
 */
async function open(page: Page): Promise<{ at: { x: number; y: number }; rest: Soldier; walk: number; sprint: number; wait: number }> {
  const movement = numbers("movement/soldier.json");
  const walk = movement["walk_speed_m_per_s"] ?? Number.NaN;
  const sprint = walk * (movement["sprint_multiplier"] ?? Number.NaN);
  expect(sprint).toBeGreaterThan(walk + 1);
  await watch(page);
  await page.goto("/");
  await running(page, 30);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  const at = { x: size.width / 2, y: size.height - 80 };
  await page.mouse.move(at.x, at.y);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
  await expect(page.locator("#key-diagram span")).toHaveText(["W", "A", "S", "D", "Space", "Shift", "RMB", "LMB"]);
  const rest = await soldier(page, (own) => own.speed === 0 && own.grounded && !own.sprinting, "the soldier stands");
  const start = await report(page);
  const wait = Math.ceil((numbers("weapons/smg.json")["sprint_to_fire_delay_s"] ?? Number.NaN) * start.tickHz);
  expect(wait).toBeGreaterThan(1);
  expect(start.gun).toEqual({ state: "ready", waits: 0, lastWaitTicks: 0 });
  await expect(page.locator("#overlay pre")).toContainText("gun: ready · waits: 0 · last wait: none yet");
  return { at, rest, walk, sprint, wait };
}

/** Waits until the report's gun row reads as `ready` says; it looks again every fifth of a second. */
async function gun(page: Page, ready: (row: Report["gun"]) => boolean, what: string): Promise<Report["gun"]> {
  let last: Report["gun"] | null = null;
  await expect.poll(async () => ((last = (await report(page)).gun), ready(last)), { message: what, timeout: 20_000, intervals: [100, 200] }).toBe(true);
  if (last === null) throw new Error(what);
  return last;
}

/** Waits until he sprints at the table's sprint speed. */
const sprints = (page: Page, sprint: number, what: string): Promise<unknown> => soldier(page, (own) => own.sprinting && own.speed > sprint - 0.01, what);

/**
 * The first break of a sprint among the ticks kept from tick `from` on (a tick he sprinted in): the ticks from the
 * first he does not sprint in to the last before he sprints again, with no tick missing between them.
 */
async function breakSince(page: Page, from: number): Promise<TickSample[]> {
  const kept = await ticks(page, from);
  const first = kept.findIndex((sample) => !sample.sprinting);
  const after = kept.findIndex((sample, at) => at > first && sample.sprinting);
  expect([first > 0, after > first], "he sprinted, broke the sprint and sprints again").toEqual([true, true]);
  const broke = kept.slice(first, after);
  expect(broke.map((sample) => sample.tick)).toEqual(broke.map((_, at) => (broke[0]?.tick ?? 0) + at));
  return broke;
}

/** One frame of the page as the shot's test samples it: the newest tick, the shots taken and drawn, and the segments drawn. */
interface ShotFrame {
  tick: number;
  taken: number;
  drawn: number;
  segments: number;
}

// The shot (Shoot's first half, "the shot"): one click fires one shot, the server's, and the page draws it. Within a
// window of ticks (never one named block) a block brings his shot; the frames' drawn segments rise above none and fall
// back to none (he does not aim, so nothing but the shot's tracer and flash is drawn); and the readout times the click
// to the flash. What it looks and sounds like is his Brave check and his listen.
test("one click: a block brings his shot within a window of ticks, its tracer and flash are drawn and gone, and the click is timed to the flash", async ({ page }) => {
  const { at } = await open(page);
  const before = await report(page);
  expect([before.shots.taken, before.shots.drawn, before.drawnSegments]).toEqual([0, 0, 0]);
  // Every frame from before the click until his shot has been drawn and is gone again, at most 120 frames: the
  // sampler runs in the page, and the click waits until it has three frames, so it never starts after the shot.
  type Sampled = { __shotFrames: ShotFrame[]; __shotDone: boolean; __shambleReport(): { tick: number; drawnSegments: number | null; shots: { taken: number; drawn: number } } };
  await page.evaluate(() => {
    const kept = window as unknown as Sampled;
    kept.__shotFrames = [];
    kept.__shotDone = false;
    const sample = (): void => {
      const data = kept.__shambleReport();
      const segments = data.drawnSegments ?? -1;
      kept.__shotFrames.push({ tick: data.tick, taken: data.shots.taken, drawn: data.shots.drawn, segments });
      const gone = data.shots.drawn >= 1 && segments === 0 && kept.__shotFrames.some((seen) => seen.segments > 0);
      if (gone || kept.__shotFrames.length >= 120) kept.__shotDone = true;
      else requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.waitForFunction(() => (window as unknown as Sampled).__shotFrames.length >= 3);
  await page.mouse.click(at.x, at.y);
  await page.waitForFunction(() => (window as unknown as Sampled).__shotDone, null, { timeout: 60_000 });
  const frames = await page.evaluate(() => (window as unknown as Sampled).__shotFrames);
  // A block brought his shot within two seconds of ticks of the report read before the click.
  const took = frames.find((seen) => seen.taken > 0);
  expect(took, "a block brought his shot").toBeDefined();
  expect((took?.tick ?? Number.POSITIVE_INFINITY) - before.tick).toBeLessThanOrEqual(2 * before.tickHz);
  // One shot, drawn once: no segment before it, some while it shows, none at the end.
  const rise = frames.findIndex((seen) => seen.segments > 0);
  expect(rise, `the drawn segments, frame by frame: ${frames.map((seen) => seen.segments).join(" ")}`).toBeGreaterThan(0);
  expect(frames.slice(0, rise).every((seen) => seen.segments === 0)).toBe(true);
  expect([frames.at(-1)?.taken, frames.at(-1)?.drawn, frames.at(-1)?.segments]).toEqual([1, 1, 0]);
  // Nothing was dropped, and the readout timed the click to the flash: once, in under a second.
  const after = await report(page);
  expect([after.shots.taken, after.shots.drawn, after.shots.unplayed, after.shots.cut]).toEqual([1, 1, 0, 0]);
  expect(after.shots.clickToFlashCount).toBe(1);
  expect([after.shots.clickToFlash > 0, after.shots.clickToFlash < 1000]).toEqual([true, true]);
  await expect(page.locator("#overlay pre")).toContainText("shots: 1 taken · 1 drawn · 0 unplayed · 0 cut");
  expect([after.errors, after.messages.refused]).toEqual([0, 0]);
  console.log(`the shot: taken at tick ${took?.tick} (the report before the click read tick ${before.tick}); segments frame by frame ${frames.map((seen) => seen.segments).join(" ")}; heard ${after.shots.heard}, unheard ${after.shots.unheard}; click to flash ${after.shots.clickToFlash.toFixed(1)} ms`);
});

test("fire held ends a sprint on the tick and keeps it off; a short click breaks it for the wait; the aim and fire share a hand", async ({ page }) => {
  const { at, rest, walk, sprint, wait } = await open(page);
  const before = await report(page);
  // He sprints: S and Shift, the long way across the test scene. His gun is down, and the readout says so.
  await page.keyboard.down("KeyS");
  await page.keyboard.down("ShiftLeft");
  await sprints(page, sprint, "S and Shift: he sprints at the table's sprint speed");
  expect((await report(page)).gun).toEqual({ state: "sprinting", waits: 0, lastWaitTicks: 0 });

  // Fire held (his Brave step 2): the eighth box lights from the server's echo and stays lit; with S and Shift still
  // down he sprints no more; the readout's row has counted one wait, of the table's length.
  const heldFrom = (await report(page)).tick;
  await page.mouse.down();
  await expect(box(page, FIRE)).toHaveClass("lit");
  expect(await gun(page, (row) => row.waits > 0, "the gun's row counted the wait after the sprint")).toEqual({ state: "ready", waits: 1, lastWaitTicks: wait });
  await expect(page.locator("#overlay pre")).toContainText(`gun: ready · waits: 1 · last wait: ${wait} ticks`);
  await page.waitForTimeout(700);
  await expect(box(page, FIRE)).toHaveClass("lit");
  const heldTo = (await report(page)).tick;
  // Let go: the box goes dark and, the keys still down, he sprints again.
  await page.mouse.up();
  await expect(box(page, FIRE)).not.toHaveClass("lit");
  await sprints(page, sprint, "fire let go with S and Shift still held: he sprints again");
  await page.keyboard.up("ShiftLeft");
  await page.keyboard.up("KeyS");
  // The S leg stayed on open ground: that way the test scene is free for about 55 m from where he starts, and a
  // slow machine runs him farther than a fast one. Judged before his speed, which a wall would lower.
  const far = Math.max(...(await ticks(page)).map((sample) => Math.hypot(sample.x - rest.x, sample.z - rest.z)));
  expect(far, "the S leg stays inside the scene's free run").toBeLessThan(50);
  // Tick by tick: from the first tick of the hold to the release he never sprinted; his gun was down for the wait's
  // ticks and up from then on; and once he had slowed he walked at his walking speed, no faster.
  const held = await breakSince(page, heldFrom);
  expect(held.at(-1)?.tick ?? 0).toBeGreaterThanOrEqual(heldTo);
  expect(held.slice(0, wait + 1).map((sample) => sample.gun)).toEqual([...Array<string>(wait).fill("waiting"), "ready"]);
  expect(held.slice(wait).filter((sample) => sample.gun !== "ready")).toEqual([]);
  const walked = held.slice(15).map((sample) => sample.speed);
  expect(walked.length).toBeGreaterThan(5);
  expect([Math.max(...walked) < walk + 0.01, Math.min(...walked) > walk - 0.01], `he walks at ${walk} while fire is held: ${Math.min(...walked)} to ${Math.max(...walked)}`).toEqual([true, true]);

  // One short click while he sprints back (his Brave step 3): the sprint breaks and comes back by itself. The break
  // is the wait, in which the click is kept, and then the tick its shot leaves on (more ticks only if this machine
  // held the button down past the wait). Every sprint that ends is followed by a wait, so the row's count is read
  // anew while he sprints: the stop between the two runs was counted, or cut short by this run, by then.
  await page.keyboard.down("KeyW");
  await page.keyboard.down("ShiftLeft");
  await sprints(page, sprint, "W and Shift: he sprints back");
  const { tick: clickedFrom, gun: sprinting } = await report(page);
  expect(sprinting.state).toBe("sprinting");
  await page.mouse.down();
  await page.mouse.up();
  expect(await gun(page, (row) => row.waits > sprinting.waits, "the gun's row counted the click's wait")).toMatchObject({ waits: sprinting.waits + 1, lastWaitTicks: wait });
  await sprints(page, sprint, "after the click the sprint comes back by itself");
  await page.keyboard.up("ShiftLeft");
  await page.keyboard.up("KeyW");
  const clicked = await breakSince(page, clickedFrom);
  expect(clicked.slice(0, wait + 1).map((sample) => sample.gun)).toEqual([...Array<string>(wait).fill("waiting"), "ready"]);
  expect(clicked.slice(wait).filter((sample) => sample.gun !== "ready")).toEqual([]);
  expect(clicked.length).toBeLessThan(30);

  // The aim and fire in one hand, by the real mouse: fire pressed while the right button is held is a press of its
  // own, and let go alone it leaves the aim held.
  await soldier(page, (own) => own.speed === 0 && !own.aiming, "he stands, out of the sights");
  await page.mouse.down({ button: "right" });
  await expect(box(page, AIM)).toHaveClass("lit");
  await page.mouse.down();
  await expect(box(page, FIRE)).toHaveClass("lit");
  await page.mouse.up();
  await expect(box(page, FIRE)).not.toHaveClass("lit");
  await expect(box(page, AIM)).toHaveClass("lit");
  await soldier(page, (own) => own.aiming, "the aim is still held after fire was let go");
  await page.mouse.up({ button: "right" });
  await expect(box(page, AIM)).not.toHaveClass("lit");
  // A drag with fire held, across the readout and back, selects none of the page's text.
  await page.mouse.down();
  await page.mouse.move(60, 60, { steps: 5 });
  await page.mouse.move(at.x, at.y, { steps: 5 });
  await page.mouse.up();
  expect(await page.evaluate(() => getSelection()?.toString() ?? "")).toBe("");

  // Every press and every release came back exactly once: S, W, Shift twice, the right button, and fire four times.
  await page.waitForFunction(() => (window as unknown as { __shambleReport(): { presses: { lost: number | null } } }).__shambleReport().presses.lost !== null);
  const end = await report(page);
  expect([end.presses.made - before.presses.made, end.presses.echoed - before.presses.echoed, end.presses.lost, end.presses.doubled]).toEqual([9, 9, 0, 0]);
  expect([end.releases.made - before.releases.made, end.releases.echoed - before.releases.echoed, end.releases.doubled]).toEqual([9, 9, 0]);
  expect([end.errors, end.messages.refused, end.olderPosts, end.wrongKeys]).toEqual([0, 0, 0, 0]);
  // A burst of clicks, which a browser reads as a double and a triple click, selects none of the page's text either.
  // After the counts above: of clicks this fast the pacer may drop one, by its own rule.
  await page.mouse.dblclick(at.x, at.y);
  await page.mouse.click(at.x, at.y, { clickCount: 3 });
  expect(await page.evaluate(() => getSelection()?.toString() ?? "")).toBe("");
  console.log(`the trigger: fire held broke the sprint for ${held.length} ticks (gun down ${wait}, then up; he walked at ${Math.min(...walked).toFixed(3)} to ${Math.max(...walked).toFixed(3)} m/s of a walk of ${walk}); a click broke it for ${clicked.length} ticks (the wait's ${wait} and the shot's); the S leg went ${far.toFixed(1)} m of about 55 free; the gun's row: ${JSON.stringify(end.gun)}`);
});
