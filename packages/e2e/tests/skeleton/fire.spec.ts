// The trigger in Chromium (Shoot's first half): the left mouse button held after a press on the picture is fire. The
// press goes to the local server as any key does and comes back in the block: the key diagram's eighth box lights
// from the echo. Each shot it fires is drawn and sounds (the shot, the first test below); what a player feels of the
// trigger is the sprint. Fire held ends a sprint on the tick and keeps it off, and one short click breaks it for the wait
// after a sprint and the one tick its kept shot leaves on. His gun is read tick by tick from each block's `ready`
// byte, and the readout's gun row, which the page holds from every block, must count the same waits.
import { expect, type Locator, type Page, test } from "@playwright/test";
import { builtText, drawn, needsBuild, type Point, postedRay, type Ray, type Report, report, running, type Soldier, soldier, type TickSample, ticks, watch } from "./report.ts";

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

/** The page's newest tick. */
const tickNow = async (page: Page): Promise<number> => (await report(page)).tick;

/** Waits until the page has read `count` more ticks. */
async function more(page: Page, count: number): Promise<void> {
  const from = await tickNow(page);
  await expect.poll(() => tickNow(page), { message: `${count} more ticks`, timeout: 20_000, intervals: [50] }).toBeGreaterThanOrEqual(from + count);
}

/**
 * Walks him along a ground axis `way` (the camera's forward or its right, as `keys` walk him: the first key along it,
 * the second against it) until his place along it is `target`, to within half a metre, and gives him as he stands
 * there: movement.spec.ts's walk, along the camera's own axes at the table's turn. A key held for n ticks carries him
 * n ticks of his walk speed in all, so each hold is planned from what is left, cut short by what a frame and a tick
 * may add, and the next hold closes the rest, the other way if he went past.
 */
async function walkAlong(page: Page, way: readonly [number, number], keys: readonly [string, string], target: number, pace: { hz: number; walk: number }): Promise<Soldier> {
  for (let holds = 0; holds < 12; holds += 1) {
    const stood = await soldier(page, (own) => own.speed === 0, "he stands on his way to the dummy");
    const left = target - (stood.x * way[0] + stood.z * way[1]);
    if (Math.abs(left) <= 0.5) return stood;
    const heldTicks = Math.max(1, Math.floor(((Math.abs(left) - 0.45) * pace.hz) / pace.walk));
    const key = keys[left > 0 ? 0 : 1];
    await page.keyboard.down(key);
    await page.waitForTimeout((heldTicks * 1000) / pace.hz);
    await page.keyboard.up(key);
    // The hold's last ticks reach the page before he is asked for again: a short hold may not have moved him yet.
    await more(page, 6);
  }
  throw new Error("twelve holds did not bring him to his place in front of the dummy");
}

/** The ray the page posted last: where it starts (the camera's place), then its direction. */
async function rayNow(page: Page): Promise<Ray> {
  const ray = await postedRay(page);
  if (ray === null) throw new Error("the page has posted no ray");
  return ray;
}

/** The posted ray once the camera rests: two rays posted at least four frames apart are the same, bit for bit. */
async function restingRay(page: Page): Promise<Ray> {
  let last = await rayNow(page);
  await expect
    .poll(
      async () => {
        await drawn(page, (await report(page)).frames + 4);
        const ray = await rayNow(page);
        const same = ray.every((part, at) => part === last[at]);
        last = ray;
        return same;
      },
      { message: "the camera comes to rest on him", timeout: 40_000 },
    )
    .toBe(true);
  return last;
}

/**
 * The cursor at `at`, and where the page's ray through it, posted once three more frames are drawn, passes the height
 * `y`: its x and z, and the ray itself.
 */
async function crossing(page: Page, at: { x: number; y: number }, y: number): Promise<{ x: number; z: number; ray: Ray }> {
  await page.mouse.move(at.x, at.y);
  await drawn(page, (await report(page)).frames + 3);
  const ray = await rayNow(page);
  const along = (y - ray[1]) / ray[4];
  return { x: ray[0] + ray[3] * along, z: ray[2] + ray[5] * along, ray };
}

// The dummy and the hit (his first hit): the test scene's dummy stands at its spawn, target_yard. He walks to five
// metres in front of it as the camera looks, the cursor is put on its body by the page's own posted rays (the camera
// resting, the cursor inside its dead zone, so the cursor alone moves the ray), and fire is held. Tick by tick, from
// every block the page took (the readout's tally): its health falls by the SMG's damage a shot, a shot every fire
// interval, it falls on the thirteenth within a window of ticks from the press, and on the down time's tick after its
// fall it stands again, whole. In a window as wide as a player's: the readout lies over the picture's whole top at
// 640 pixels, and here it covers the top 300 pixels, above the dummy.
test.describe("the dummy", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("aimed at the dummy, held fire brings hits, a fall and a return within a window of ticks", async ({ page }) => {
    test.setTimeout(180_000);
    const { walk } = await open(page);
    const map = JSON.parse(builtText("maps/test-scene.json")) as { bounds: { min: Point }; spawns: { id: string; at: Point }[] };
    const dummy = map.spawns.find((spawn) => spawn.id === "target_yard")?.at;
    if (dummy === undefined) throw new Error("the test scene holds no target_yard");
    const floor = map.bounds.min[1];
    const movement = numbers("movement/soldier.json");
    const smg = numbers("weapons/smg.json");
    const health = movement["dummy_health"] ?? Number.NaN;
    const downS = movement["dummy_down_time_s"] ?? Number.NaN;
    const radius = movement["hit_cylinder_radius_m"] ?? Number.NaN;
    const damage = smg["damage"] ?? Number.NaN;
    const interval = smg["fire_interval_s"] ?? Number.NaN;
    const fullTo = smg["falloff_start_m"] ?? Number.NaN;
    const start = await report(page);
    const hz = start.tickHz;
    // The page holds the map's dummies from the first block, this one and the two that walk, up and whole.
    expect(start.dummies).toEqual({ count: 3, down: 0, firstHealth: health, falls: 0, returns: 0 });
    await expect(page.locator("#overlay pre")).toContainText(`soldiers: 4 · blend: `);
    await expect(page.locator("#overlay pre")).toContainText(` · dummies: 3 (0 down) · first's health: ${health.toFixed(2)} · falls: 0 · returns: 0`);

    // His place: five metres in front of the dummy as the camera looks (the table's turn), inside the SMG's full
    // damage. He walks there in the small picture the other walks have: a key reaches the match with a drawn frame, and
    // on a slow machine a frame of the wide one is so late that every hold carried him past his place. Then the cursor
    // goes where the dummy is, inside the dead zone, so the camera rests.
    const yaw = ((numbers("camera/follow.json")["turn_deg"] ?? Number.NaN) * Math.PI) / 180;
    const forward: [number, number] = [-Math.sin(yaw), -Math.cos(yaw)];
    const right: [number, number] = [Math.cos(yaw), -Math.sin(yaw)];
    const place: [number, number] = [dummy[0] - forward[0] * 5, dummy[2] - forward[1] * 5];
    const guess = { x: 640, y: 354 };
    const wide = page.viewportSize() ?? { width: 1280, height: 720 };
    await page.setViewportSize({ width: 640, height: 400 });
    await page.mouse.move(320, 200);
    const pace = { hz, walk };
    await walkAlong(page, forward, ["KeyW", "KeyS"], place[0] * forward[0] + place[1] * forward[1], pace);
    const there = await walkAlong(page, right, ["KeyD", "KeyA"], place[0] * right[0] + place[1] * right[1], pace);
    await page.setViewportSize(wide);
    await page.mouse.move(guess.x, guess.y);
    const off = Math.hypot(there.x - dummy[0], there.z - dummy[2]);
    expect([off > 4, off < 6, off < fullTo], `he stands ${off.toFixed(2)} m from the dummy`).toEqual([true, true, true]);
    const rest = await restingRay(page);

    // The cursor onto the dummy's body: where the ray through it passes a metre above the floor is the dummy's middle.
    // The two steps of the cursor give the change of that point a pixel (the view is the same: the camera rests and
    // the cursor stays inside the dead zone), and each move closes what is left, until it is under a centimetre.
    const height = floor + 1;
    const step = 16;
    const p0 = await crossing(page, guess, height);
    const px = await crossing(page, { x: guess.x + step, y: guess.y }, height);
    const py = await crossing(page, { x: guess.x, y: guess.y + step }, height);
    const [a, b, c, d] = [(px.x - p0.x) / step, (py.x - p0.x) / step, (px.z - p0.z) / step, (py.z - p0.z) / step];
    const det = a * d - b * c;
    let at = guess;
    let near = p0;
    for (let moves = 0; moves < 4 && Math.hypot(dummy[0] - near.x, dummy[2] - near.z) >= 0.01; moves += 1) {
      const [ex, ez] = [dummy[0] - near.x, dummy[2] - near.z];
      at = { x: at.x + (d * ex - b * ez) / det, y: at.y + (-c * ex + a * ez) / det };
      near = await crossing(page, at, height);
    }
    expect(Math.hypot(dummy[0] - near.x, dummy[2] - near.z), "the cursor's ray passes through the dummy's middle").toBeLessThan(0.01);
    // The camera never moved: every ray started where the resting one did, bit for bit.
    expect([p0, px, py, near].every(({ ray }) => ray[0] === rest[0] && ray[1] === rest[1] && ray[2] === rest[2])).toBe(true);
    // The cursor is on the picture, clear of the readout, and the aim the server holds is on the dummy's body: a point
    // on its round within the centimetres an aim is held in, above the floor.
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
    const aimed = await soldier(
      page,
      (own) => own.speed === 0 && own.aim !== null && Math.hypot(own.aim[0] - dummy[0], own.aim[2] - dummy[2]) <= radius + 0.01 && own.aim[1] > floor,
      "the aim the server holds is on the dummy's body",
    );

    // Fire held until it falls, then let go; it stands again by itself.
    const pressedAt = await tickNow(page);
    await page.mouse.down();
    await expect.poll(async () => (await report(page)).dummies.falls, { message: "held fire fells the dummy", timeout: 20_000, intervals: [50] }).toBe(1);
    await page.mouse.up();
    await expect.poll(async () => (await report(page)).dummies.returns, { message: "the dummy stands again", timeout: 20_000, intervals: [100] }).toBe(1);
    await more(page, 3);

    // Tick by tick from the press, every tick read: the first one's health each time it changed.
    const kept = await ticks(page, pressedAt);
    expect(kept.filter((sample, index) => index > 0 && sample.tick !== (kept[index - 1]?.tick ?? 0) + 1).map((sample) => sample.tick), "the page read every tick's block").toEqual([]);
    const changes = kept.filter((sample, index) => index === 0 || sample.dummies.firstHealth !== kept[index - 1]?.dummies.firstHealth);
    const shots = Math.ceil(health / damage);
    // Thirteen hits of the table's damage, the last one to 0, and then whole again: nothing else, before or after.
    const want = [...Array.from({ length: shots }, (_, hit) => health - hit * damage), 0, health];
    expect(changes.map((sample) => sample.dummies.firstHealth)).toEqual(want);
    const hits = changes.slice(1, shots + 1);
    const fall = changes[shots];
    const back = changes[shots + 1];
    if (fall === undefined || back === undefined) throw new Error("no fall and return among the ticks");
    // The window: the first hit within a second of ticks from the press, then a hit every fire interval (in whole
    // ticks, the interval's floor or ceiling: fire stayed held and no shot missed), the fall on the last of them.
    expect((hits[0]?.tick ?? Number.POSITIVE_INFINITY) - pressedAt).toBeLessThanOrEqual(hz);
    const gaps = hits.slice(1).map((sample, index) => sample.tick - (hits[index]?.tick ?? 0));
    expect(gaps.filter((gap) => gap < Math.floor(interval * hz) || gap > Math.ceil(interval * hz)), `the ticks between hits: ${gaps.join(" ")}`).toEqual([]);
    expect([fall.dummies.down, fall.dummies.falls, fall.dummies.returns]).toEqual([1, 1, 0]);
    // Down from its fall to its return, which comes on the down time's tick after the fall, standing and whole.
    expect(kept.filter((sample) => sample.tick >= fall.tick && sample.tick < back.tick && sample.dummies.down !== 1)).toEqual([]);
    expect(back.tick - fall.tick).toBe(Math.round(downS * hz));
    expect([back.dummies.count, back.dummies.down, back.dummies.falls, back.dummies.returns]).toEqual([3, 0, 1, 1]);
    await expect(page.locator("#overlay pre")).toContainText(` · dummies: 3 (0 down) · first's health: ${health.toFixed(2)} · falls: 1 · returns: 1`);
    const end = await report(page);
    expect([end.errors, end.messages.refused]).toEqual([0, 0]);
    console.log(`the dummy: he stood ${off.toFixed(2)} m from it, the aim on its body at ${JSON.stringify(aimed.aim)}; the first hit ${(hits[0]?.tick ?? 0) - pressedAt} ticks after the press, ${hits.length} hits ${gaps.join(" ")} ticks apart, its fall at tick ${fall.tick} and its return ${back.tick - fall.tick} ticks after; ${end.shots.taken} shots taken, ${end.shots.drawn} drawn`);
  });
});
