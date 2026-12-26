// The trigger in Chromium (Shoot's first half): the left mouse button held after a press on the picture is fire. The
// press goes to the local server as any key does and comes back in the block: the key diagram's eighth box lights
// from the echo. Each shot it fires is drawn and sounds (the shot, the first test below); what a player feels of the
// trigger is the sprint. Fire held ends a sprint on the tick and keeps it off, and one short click breaks it for the wait
// after a sprint and the one tick its kept shot leaves on. His gun is read tick by tick from each block's `ready`
// byte, and the readout's gun row, which the page holds from every block, must count the same waits.
import { expect, type Locator, type Page, test } from "@playwright/test";
import { BLOCK_LAYOUT } from "../../../types/src/generated/block/layout.ts";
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
  await expect(page.locator("#key-diagram span")).toHaveText(["W", "A", "S", "D", "Space", "Shift", "RMB", "LMB", "R", "Q"]);
  const rest = await soldier(page, (own) => own.speed === 0 && own.grounded && !own.sprinting, "the soldier stands");
  const start = await report(page);
  const wait = Math.ceil((numbers("weapons/smg.json")["sprint_to_fire_delay_s"] ?? Number.NaN) * start.tickHz);
  expect(wait).toBeGreaterThan(1);
  expect(start.gun).toEqual({ state: "ready", waits: 0, lastWaitTicks: 0 });
  await expect(page.locator("#overlay pre")).toContainText("gun: smg ready · waits: 0 · last wait: none yet");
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

test("each gun has its own burst: one click of the SMG starts a sound of 0.09 s, one of the rifle one of 0.3 s", async ({ page }) => {
  // Every sound the page starts from here on, by its buffer's length in seconds; the page's own call goes on unchanged.
  type Heard = { __sounds: number[] };
  await page.addInitScript(() => {
    const kept = window as unknown as Heard;
    kept.__sounds = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...given: Parameters<typeof start>): void {
      kept.__sounds.push(Math.round((this.buffer?.duration ?? 0) * 1000) / 1000);
      start.apply(this, given);
    };
  });
  const { at } = await open(page);
  const sounds = (): Promise<number[]> => page.evaluate(() => (window as unknown as Heard).__sounds.splice(0));
  const shoot = async (nth: number): Promise<number[]> => {
    await page.mouse.click(at.x, at.y);
    await expect.poll(async () => (await report(page)).shots.drawn, { message: `shot ${nth} is drawn`, timeout: 20_000, intervals: [50] }).toBe(nth);
    return sounds();
  };
  expect(await shoot(1)).toEqual([0.09]);
  await page.keyboard.press("KeyQ");
  await expect(page.locator("#overlay pre")).toContainText("gun: rifle ready");
  // The rifle is empty after its shot and loads by itself: that is the click beside its burst (0.03 s).
  expect((await shoot(2)).sort()).toEqual([0.03, 0.3]);
  const { shots, errors } = await report(page);
  expect([shots.heard, shots.unheard, errors]).toEqual([2, 0, 0]);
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
  await expect(page.locator("#overlay pre")).toContainText(`gun: smg ready · waits: 1 · last wait: ${wait} ticks`);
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

/** A soldier in a block: his id, whether he stands, and his feet. */
type Body = [id: number, stands: boolean, x: number, y: number, z: number];
/** What a block held for the walkers' test: the post its tick used, the aim the server held, the rows of slots 1 to 3. */
interface Held {
  used: number;
  aim: Point;
  others: Body[];
}
/** What the page posted for the walkers' test: the cursor's ray, and the view time of the frame it was made from. */
interface Posted {
  ray: Ray;
  view: [tick: number, fraction: number];
}
type Kept = { __posted: Record<number, Posted>; __held: Record<number, Held> };

/** Before the page opens: from then on every input post and every block is kept, by post number and by tick. */
async function watchBodies(page: Page): Promise<void> {
  await page.addInitScript(({ header, link, own, soldiers }) => {
    const kept = window as unknown as Kept;
    kept.__posted = {};
    kept.__held = {};
    const heard = new WeakSet<Worker>();
    const read = (event: MessageEvent<{ type?: string; buffer?: ArrayBuffer }>): void => {
      if (event.data.type !== "block" || event.data.buffer === undefined) return;
      const block = new DataView(event.data.buffer);
      const float = (at: number): number => block.getFloat32(at, true);
      const [ax, ay, az] = [own.fields.aim_x, own.fields.aim_y, own.fields.aim_z].map((field) => float(own.offset + field.offset));
      const others = [1, 2, 3].map((slot): Body => {
        const at = soldiers.offset + slot * soldiers.stride;
        const { id, flags, pos_x, pos_y, pos_z } = soldiers.fields;
        return [block.getUint32(at + id.offset, true), (block.getUint8(at + flags.offset) & 3) === 3, float(at + pos_x.offset), float(at + pos_y.offset), float(at + pos_z.offset)];
      });
      kept.__held[block.getUint32(header.fields.tick.offset, true)] = { used: block.getUint32(link.offset + link.fields.post_used.offset, true), aim: [ax ?? 0, ay ?? 0, az ?? 0], others };
    };
    const send = Worker.prototype.postMessage as (this: Worker, message: unknown, transfer?: unknown) => void;
    Worker.prototype.postMessage = function (this: Worker, message: unknown, transfer?: unknown): void {
      if (!heard.has(this)) this.addEventListener("message", read);
      heard.add(this);
      const post = message as Record<"post" | "ox" | "oy" | "oz" | "dx" | "dy" | "dz" | "viewTick" | "viewFraction", number> & { type: string };
      if (post.type === "input") kept.__posted[post.post] = { ray: [post.ox, post.oy, post.oz, post.dx, post.dy, post.dz], view: [post.viewTick, post.viewFraction] };
      send.call(this, message, transfer);
    };
  }, BLOCK_LAYOUT);
}

/** Whether a ray meets an upright cylinder at (x, z) from height `low` to `high`, `radius` wide. */
function meets([ox, oy, oz, dx, dy, dz]: Ray, x: number, z: number, radius: number, low: number, high: number): boolean {
  const [fx, fz, flat] = [ox - x, oz - z, dx * dx + dz * dz];
  const half = (fx * dx + fz * dz) ** 2 - flat * (fx * fx + fz * fz - radius * radius);
  if (half <= 0) return false;
  const middle = -(fx * dx + fz * dz) / flat;
  const [one, two] = [middle - Math.sqrt(half) / flat, middle + Math.sqrt(half) / flat].map((along) => oy + dy * along);
  return Math.min(one ?? 0, two ?? 0) < high && Math.max(one ?? 0, two ?? 0) > low;
}

// The dummy and the hit (his first hit): the test scene's dummy stands at its spawn, target_yard. He walks to five
// metres in front of it as the camera looks, the cursor is put on its body by the page's own posted rays (the camera
// resting, the cursor inside its dead zone, so the cursor alone moves the ray), and fire is held. Tick by tick, from
// every block the page took (the readout's tally): its health falls by the SMG's damage a shot, a shot every fire
// interval, it falls on the thirteenth within a window of ticks from the press, and on the down time's tick after its
// fall it stands again, whole. Then the same on its face as it is drawn, and one shot at its boots. In a window as wide as a player's: the readout lies over the picture's whole top at
// 640 pixels, and here it covers the top 300 pixels, above the dummy.
test.describe("the dummy", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("aimed at the dummy, held fire brings hits, a fall and a return within a window of ticks; and the aim is on a walker whenever the cursor is", async ({ page }) => {
    test.setTimeout(180_000);
    await watchBodies(page);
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
    const onto = async (x: number, z: number, up: number): Promise<void> => {
      near = await crossing(page, at, floor + up);
      for (let moves = 0; moves < 4 && Math.hypot(x - near.x, z - near.z) >= 0.01; moves += 1) {
        const [ex, ez] = [x - near.x, z - near.z];
        at = { x: at.x + (d * ex - b * ez) / det, y: at.y + (-c * ex + a * ez) / det };
        near = await crossing(page, at, floor + up);
      }
      expect(Math.hypot(x - near.x, z - near.z), "the cursor's ray passes through the spot asked for").toBeLessThan(0.01);
    };
    await onto(dummy[0], dummy[2], 1);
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
    // What `hits` hits since the last call drew: a cross each, every one of them the bigger one or none. A page with no frame for
    // ten ticks drops a shot unplayed and counts it (events.ts), so no more crosses may be missing than it counted.
    let seen = { crosses: 0, headCrosses: 0, unplayed: 0 };
    const drew = (now: Report["shots"], hits: number, onHead: boolean): void => {
      const [crosses, bigger, missing] = [now.crosses - seen.crosses, now.headCrosses - seen.headCrosses, now.unplayed - seen.unplayed];
      expect(crosses, `the crosses of ${hits} hits, ${missing} shots unplayed`).toBeGreaterThanOrEqual(Math.max(1, hits - missing));
      expect(crosses).toBeLessThanOrEqual(hits);
      expect(bigger, "the bigger crosses").toBe(onHead ? crosses : 0);
      seen = now;
    };
    drew(end.shots, shots, false);
    console.log(`the dummy: he stood ${off.toFixed(2)} m from it, the aim on its body at ${JSON.stringify(aimed.aim)}; the first hit ${(hits[0]?.tick ?? 0) - pressedAt} ticks after the press, ${hits.length} hits ${gaps.join(" ")} ticks apart, its fall at tick ${fall.tick} and its return ${back.tick - fall.tick} ticks after; ${end.shots.taken} shots taken, ${end.shots.drawn} drawn`);

    // The head: the cursor on the drawn face (1.58 m up, 0.1 m before its middle), fire held until it falls again. Every hit
    // takes the table's head share and draws the bigger cross.
    const [headTimes, legsTimes] = [movement["head_damage_multiplier"] ?? Number.NaN, movement["legs_damage_multiplier"] ?? Number.NaN];
    const healths = async (since: number): Promise<(number | null)[]> => {
      const seen = (await ticks(page, since)).map((sample) => sample.dummies.firstHealth);
      return seen.filter((now, index) => index === 0 || now !== seen[index - 1]).map((now) => (now === null ? null : Math.round(now * 100) / 100));
    };
    const left = (times: number, hits: number, from = health): number => Math.round(Math.max(0, from - hits * damage * times) * 100) / 100;
    await onto(dummy[0] - forward[0] * 0.1, dummy[2] - forward[1] * 0.1, 1.58);
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x ?? 0, y ?? 0)?.id, [at.x, at.y])).toBe("view");
    const headFrom = await tickNow(page);
    await page.mouse.down();
    await expect.poll(async () => (await report(page)).dummies.falls, { message: "shots at its head fell the dummy", timeout: 20_000, intervals: [50] }).toBe(2);
    await page.mouse.up();
    await expect.poll(async () => (await report(page)).dummies.returns, { message: "the dummy stands again", timeout: 20_000, intervals: [100] }).toBe(2);
    await more(page, 3);
    const heads = Math.ceil(health / (damage * headTimes));
    expect(heads).toBe(5);
    expect(await healths(headFrom)).toEqual([...Array.from({ length: heads + 1 }, (_, hits) => left(headTimes, hits)), health]);
    const head = (await report(page)).shots;
    drew(head, heads, true);

    // A click with the cursor on the front of its boots: the legs' share, and a cross as on a body. A slow machine can hold a
    // click past the gun's next round, so the hits are counted from its health, each of them the legs' share. The counts are
    // read once no shot came for fifteen ticks and each was drawn or left unplayed; a click left unplayed whole is made again.
    await onto(dummy[0] - forward[0] * 0.14, dummy[2] - forward[1] * 0.14, 0.2);
    const legsFrom = await tickNow(page);
    const settled = async (): Promise<Report["shots"]> => {
      const { taken } = (await report(page)).shots;
      await more(page, 15);
      const now = (await report(page)).shots;
      return now.taken === taken && now.drawn + now.unplayed === taken ? now : settled();
    };
    let boots = head;
    for (let clicks = 0; clicks < 4 && boots.crosses === head.crosses; clicks += 1) {
      const { taken } = boots;
      await page.mouse.down();
      await page.mouse.up();
      await expect.poll(async () => (await report(page)).shots.taken, { message: "the click's shot", timeout: 20_000, intervals: [50] }).toBeGreaterThan(taken);
      boots = await settled();
    }
    const its = await healths(legsFrom);
    const legs = its.length - 1;
    const whole = left(legsTimes, legs);
    expect(its).toEqual(Array.from({ length: legs + 1 }, (_, hits) => left(legsTimes, hits)));
    drew(boots, legs, false);
    console.log(`its head: ${heads} hits of ${(damage * headTimes).toFixed(2)} felled it, ${head.headCrosses} bigger crosses; its boots: ${legs} left ${whole}`);
    await onto(dummy[0], dummy[2], 1);

    // The rifle on the same spot as before: one shot takes its whole damage off at once. From the hip its spread of 0.022 rad is
    // 11 cm here, inside the body, so whatever the page's seed it hits. Then the SMG again.
    const rifle = numbers("weapons/rifle.json");
    await page.keyboard.press("KeyQ");
    await expect(page.locator("#overlay pre")).toContainText("gun: rifle ready");
    await page.mouse.down();
    await page.mouse.up();
    await expect.poll(async () => (await report(page)).dummies.firstHealth, { message: "the rifle's one hit", timeout: 20_000, intervals: [50] }).not.toBe(whole);
    expect((await report(page)).dummies.firstHealth).toBeCloseTo(whole - (rifle["damage"] ?? Number.NaN), 2);
    await page.keyboard.press("KeyQ");
    await expect(page.locator("#overlay pre")).toContainText("gun: smg ready");

    // The walker: the cursor rests on the middle of the line target_yard_b_walk walks, and fire is held until something
    // falls there and stands again. A hit proves little here: a resting cursor hits at every pass whatever the server
    // aims at. So each tick's post is read: whenever its ray met the walker as its frame drew it, 5 cm inside the hit
    // cylinder, the aim the server held after that tick lies on that walker, where the block before the tick has it.
    // `late` are those of them whose ray misses it there: an aim cast among the bodies as they stand would be off it.
    const line = map.spawns.find((spawn) => spawn.id === "target_yard_b_walk")?.at ?? dummy;
    const middle = [line[0], line[2] + 4] as const;
    for (let moves = 0; moves < 4; moves += 1) {
      const [ex, ez] = [middle[0] - near.x, middle[1] - near.z];
      at = { x: at.x + (d * ex - b * ez) / det, y: at.y + (-c * ex + a * ez) / det };
      await page.mouse.move(at.x, at.y);
      await restingRay(page);
      near = await crossing(page, at, height);
    }
    const from = await tickNow(page);
    const tall = movement["hit_cylinder_height_m"] ?? Number.NaN;
    const onIt = async (): Promise<{ met: number; late: number; astray: string[] }> => {
      const { posted, held } = await page.evaluate(() => ({ posted: (window as unknown as Kept).__posted, held: (window as unknown as Kept).__held }));
      const found = { met: 0, late: 0, astray: [] as string[] };
      for (let tick = from; held[tick] !== undefined; tick += 1) {
        const { used, aim } = held[tick] ?? { used: 0, aim: [0, 0, 0] };
        const post = posted[used];
        const [older, share] = [post?.view[0] ?? 0, (post?.view[1] ?? 0) / 65_536];
        // The endpoint keeps where the bodies stood for sixteen ticks; a frame from before them is cast as they stand.
        const [was, is, now] = [held[older]?.others[2], held[share > 0 ? older + 1 : older]?.others[2], held[tick - 1]?.others[2]];
        if (post === undefined || was === undefined || is === undefined || now === undefined || tick - older > 16) continue;
        if (![was, is, now].every(([id, stands]) => stands && id === now[0])) continue;
        const [x, z] = [was[2] + (is[2] - was[2]) * share, was[4] + (is[4] - was[4]) * share];
        if (!meets(post.ray, x, z, radius - 0.05, floor + 0.05, floor + tall - 0.05)) continue;
        found.met += 1;
        if (!meets(post.ray, now[2], now[4], radius, floor, floor + tall)) found.late += 1;
        if (!(aim[1] > floor && Math.hypot(aim[0] - now[2], aim[2] - now[4]) <= radius + 0.01)) found.astray.push(`tick ${tick}: the aim ${aim.join(", ")}, the walker at ${now.slice(2).join(", ")}`);
      }
      return found;
    };
    await page.mouse.down();
    await expect.poll(async () => (await report(page)).dummies.falls, { message: "held fire fells the walker", timeout: 60_000, intervals: [100] }).toBe(3);
    await page.mouse.up();
    await expect.poll(async () => (await report(page)).dummies.returns, { message: "the walker stands again", timeout: 20_000, intervals: [100] }).toBe(3);
    const felled = (await report(page)).tick - from;
    // It walks through the resting cursor again until enough of the ticks that tell the two casts apart have come.
    await expect.poll(async () => (await onIt()).late, { message: "ticks whose ray met the walker as drawn and misses it where it stands", timeout: 40_000, intervals: [1000] }).toBeGreaterThanOrEqual(6);
    const { met, late, astray } = await onIt();
    console.log(`the walker: felled and back ${felled} ticks after the press; the cursor's ray met it as drawn on ${met} ticks, on ${late} of them it had walked out of the ray, and the server's aim was off it on ${astray.length}`);
    expect(astray).toEqual([]);
    expect((await report(page)).errors).toBe(0);
  });
});
