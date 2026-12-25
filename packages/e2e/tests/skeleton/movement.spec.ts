// The soldier's movement on the built page, in Chromium (change-set 4c-2, step 7): what the native tests prove of the
// rules, seen once through the whole page: the keys, the camera's turn, the Worker, the blocks and the page's own
// reading of them. On the street he eases in and out of his walk, jumps once per press and at each landing while
// Space is held, and the camera follows him; in the yard he gains the 0.55 m step and is stopped by the 0.56 m one,
// and on the steep ramp his aim is where the cursor's ray meets the ramp, and he faces it. Every expected number is
// worked out from the bundle the page was built with (the movement table, the camera table, the map); the jump's
// rise is also held to his Export's own number. His soldier is read once for every tick (`watch`, report.ts).
import { expect, type Page, test } from "@playwright/test";
import { builtText, middleMeets, needsBuild, type Point, postedRay, report, running, type Soldier, soldier, type TickSample, ticks, watch } from "./report.ts";

test.beforeAll(() => void needsBuild());
// A small picture, as the camera panel's spec has it: the software renderer draws it several times as fast, and the
// camera eases by the frame.
test.use({ viewport: { width: 640, height: 400 } });

interface Shape {
  id: string;
  type: string;
  min: Point;
  max: Point;
}

/** The game's own tables, the map's shapes and the floor's height, from the bundle the page was built with. */
function content(): { camera: Record<string, number>; movement: Record<string, number>; floor: number; shape(id: string): Shape } {
  const map = JSON.parse(builtText("maps/test-scene.json")) as { bounds: { min: Point }; shapes: Shape[] };
  const shape = (id: string): Shape => {
    const found = map.shapes.find((entry) => entry.id === id);
    if (found === undefined) throw new Error(`the built map holds no ${id}`);
    return found;
  };
  return {
    camera: JSON.parse(builtText("camera/follow.json")) as Record<string, number>,
    movement: JSON.parse(builtText("movement/soldier.json")) as Record<string, number>,
    floor: map.bounds.min[1],
    shape,
  };
}

/** The page with every tick kept, the match running and the cursor at rest in the picture's middle, inside the dead zone. */
async function open(page: Page): Promise<{ width: number; height: number }> {
  await watch(page);
  await page.goto("/");
  await running(page, 30);
  const size = page.viewportSize();
  if (size === null) throw new Error("the page has no viewport");
  await page.mouse.move(size.width / 2, size.height / 2);
  return size;
}

/** The newest tick kept. */
const newest = async (page: Page): Promise<number> => (await ticks(page)).at(-1)?.tick ?? 0;

/** The ticks from `from` on, which must follow one another: a tick the page never read would hide a step of the easing. */
async function since(page: Page, from: number): Promise<TickSample[]> {
  const kept = await ticks(page, from);
  const gaps = kept.flatMap((sample, at) => (at > 0 && sample.tick !== (kept[at - 1]?.tick ?? 0) + 1 ? [sample.tick] : []));
  expect(gaps, "the page read every tick's block").toEqual([]);
  return kept;
}

/** Waits until the page has read `count` more ticks. */
async function more(page: Page, count: number): Promise<void> {
  const from = await newest(page);
  await expect.poll(() => newest(page), { message: `${count} more ticks`, timeout: 20_000, intervals: [50] }).toBeGreaterThanOrEqual(from + count);
}

/** The times he was in the air, in order: the ticks each began and ended with, and the highest his feet were. */
function flights(kept: readonly TickSample[]): { from: number; to: number; top: number; landed: boolean }[] {
  const out: { from: number; to: number; top: number; landed: boolean }[] = [];
  let open: { from: number; to: number; top: number; landed: boolean } | null = null;
  for (const sample of kept) {
    if (!sample.grounded) {
      open ??= out[out.push({ from: sample.tick, to: sample.tick, top: sample.y, landed: false }) - 1] ?? null;
      if (open !== null) {
        open.to = sample.tick;
        open.top = Math.max(open.top, sample.y);
      }
    } else if (open !== null) {
      open.landed = true;
      open = null;
    }
  }
  return out;
}

test("on the street: the walk eases in and out to his walk speed, one jump per press and one at each landing while held, and the camera follows him", async ({ page }) => {
  test.setTimeout(120_000);
  const { camera, movement, floor } = content();
  await open(page);
  const hz = (await report(page)).tickHz;
  const walkSpeed = movement["walk_speed_m_per_s"] ?? 0;
  expect([hz, walkSpeed]).toEqual([30, 6.3]);
  /** How far the aim the server holds is from where the resting camera's middle ray would meet the floor at his place. */
  const aimOff = (own: Soldier): number => {
    const meets = middleMeets(camera, own, floor);
    return own.aim === null ? Number.POSITIVE_INFINITY : Math.hypot(own.aim[0] - meets[0], own.aim[2] - meets[2]);
  };
  const rest = await soldier(page, (own) => own.speed === 0 && own.grounded && aimOff(own) < 0.05, "he stands, and the camera rests on him: the aim is where its middle ray meets the floor");

  // The walk. D held at the table's own turn, for seven metres and more, then let go (W's way from the spawn would
  // take the aim to the map's edge, where it is held to the map).
  const walkFrom = await newest(page);
  await page.keyboard.down("KeyD");
  const walking = await soldier(page, (own) => Math.hypot(own.x - rest.x, own.z - rest.z) > 7, "D walks him seven metres");
  // While he walks the camera trails him: its middle ray meets the floor behind where it will once it rests, by more
  // than his speed over the camera's follow rate (0.9 m). The aim's own way to the server is about 0.5 m of it: a limit
  // under that would hold for a camera that never trails.
  const trailed = aimOff(walking);
  const trail = walkSpeed / (camera["camera_follow_rate_per_s"] ?? 0);
  expect(trail).toBeCloseTo(0.9, 9);
  expect(trailed).toBeGreaterThan(trail);
  await page.keyboard.up("KeyD");
  const stopped = await soldier(page, (own) => own.speed === 0, "he stops once D is let go");
  expect(Math.hypot(stopped.x - rest.x, stopped.z - rest.z)).toBeGreaterThan(5);
  // Thirty ticks after the key went up are read below; he stands from about the twenty-fourth.
  await more(page, 12);
  const walk = await since(page, walkFrom);
  const full = Math.max(...walk.map((sample) => sample.speed));
  // His walk speed is the table's, at the table's turn too: the move goes over the wire as a whole-number direction
  // (input/move.ts), and every direction the keys can give is a full-length move to the simulation
  // (`FULL_MOVE_SQ`, crates/sim/src/world.rs).
  expect(full).toBeCloseTo(walkSpeed, 4);
  // Easing in: each tick closes the same share of what is left to the full speed, the share that makes nine tenths
  // of it in the table's time. Tick by tick, from the first tick that moved him.
  const upTicks = (movement["speed_up_time_to_90pct_s"] ?? 0) * hz;
  const stopTicks = (movement["stop_time_to_10pct_s"] ?? 0) * hz;
  expect(Math.min(upTicks, stopTicks)).toBeGreaterThan(2);
  const first = walk.findIndex((sample) => sample.speed > 0);
  expect(first).toBeGreaterThan(0);
  const rising = (k: number): number => walk[first + k - 1]?.speed ?? Number.NaN;
  for (let k = 1; k <= 30; k += 1) expect(rising(k), `easing in, tick ${k}`).toBeCloseTo(full * (1 - 10 ** (-k / upTicks)), 2);
  // Nine tenths of the full speed within the table's time, taken to the whole tick, and not a tick sooner.
  expect(rising(Math.ceil(upTicks))).toBeGreaterThan(0.9 * full - 0.005);
  expect(rising(Math.ceil(upTicks) - 1)).toBeLessThan(0.9 * full);
  // Easing out: from the first tick that slowed him, each tick keeps the same share, down to a tenth in the table's
  // time, and then to exactly nothing.
  const last = walk.findLastIndex((sample) => sample.speed > full - 1e-3);
  const falling = (k: number): number => walk[last + k]?.speed ?? Number.NaN;
  for (let k = 1; k <= 30; k += 1) expect(falling(k), `easing out, tick ${k}`).toBeCloseTo(full * 10 ** (-k / stopTicks), 2);
  expect(falling(Math.ceil(stopTicks))).toBeLessThan(0.1 * full + 0.005);
  expect(falling(Math.ceil(stopTicks) - 1)).toBeGreaterThan(0.1 * full);
  expect(walk.at(-1)?.speed).toBe(0);
  // The camera follows: once it rests again, its middle ray meets the floor at his new place as it did at his old.
  const followed = await soldier(page, (own) => own.speed === 0 && aimOff(own) < 0.05, "the camera has followed him to where he stopped");

  // The jump. One press of Space, shorter than a tick or not: one take-off, and after the landing he stays down.
  // The feet's top is the table's reach less the step-up (the take-off is made for that rise: crates/sim/src/rules.rs),
  // which is his Export's jump rise, 2.521 m; a tick can sit beside the arc's very top by at most the fall of one
  // tick from rest, gravity over the tick rate squared (0.027 m), and the top is held to that both ways.
  const rise = (movement["jump_reach_m"] ?? 0) - (movement["step_up_m"] ?? 0);
  expect(rise).toBeCloseTo(2.521, 9);
  const within = (movement["gravity_m_per_s2"] ?? 0) / (hz * hz);
  expect(within).toBeLessThan(0.027);
  const tapFrom = await newest(page);
  await page.keyboard.press("Space");
  await soldier(page, (own) => !own.grounded, "Space lifts him off the ground");
  await soldier(page, (own) => own.grounded, "he lands");
  await more(page, 15);
  const tap = await since(page, tapFrom);
  const one = flights(tap);
  expect(one.length, "one press, one take-off").toBe(1);
  expect(Math.abs((one[0]?.top ?? 0) - followed.y - rise)).toBeLessThan(within);
  expect(tap.slice(-15).every((sample) => sample.grounded && sample.y === followed.y)).toBe(true);
  expect(tap.every((sample) => sample.x === followed.x && sample.z === followed.z)).toBe(true);
  // Space held: a take-off at each landing, the tick after it; let go in the air, he lands and stays down.
  const heldFrom = await newest(page);
  await page.keyboard.down("Space");
  await expect.poll(async () => flights(await ticks(page, heldFrom)).filter((flight) => flight.landed).length, { message: "three jumps with Space held", timeout: 20_000, intervals: [100] }).toBeGreaterThanOrEqual(3);
  await soldier(page, (own) => !own.grounded, "he is in the air again");
  await page.keyboard.up("Space");
  await soldier(page, (own) => own.grounded, "he lands with Space let go");
  await more(page, 15);
  const held = await since(page, heldFrom);
  const many = flights(held);
  expect(many.length).toBeGreaterThanOrEqual(4);
  for (const [at, flight] of many.entries()) {
    expect(Math.abs(flight.top - followed.y - rise), `the top of jump ${at + 1}`).toBeLessThan(within);
    // On the ground for one tick between two jumps: the landing's own tick.
    const next = many[at + 1];
    if (next !== undefined) expect(next.from - flight.to, `the ticks on the ground after jump ${at + 1}`).toBe(2);
  }
  expect(held.slice(-15).every((sample) => sample.grounded && sample.y === followed.y)).toBe(true);

  const end = await report(page);
  expect([end.errors, end.messages.refused, end.worker?.drops]).toEqual([0, 0, 0]);
  const tops = [...one, ...many].map((flight) => (flight.top - followed.y).toFixed(4)).join(", ");
  console.log(`the walk: full speed ${full.toFixed(4)} m/s (the table's ${walkSpeed}), ${(rising(Math.ceil(upTicks)) / full).toFixed(3)} of it after ${Math.ceil(upTicks)} ticks, ${(falling(Math.ceil(stopTicks)) / full).toFixed(3)} of it ${Math.ceil(stopTicks)} ticks after D was let go; the camera trailed by ${trailed.toFixed(2)} m and came to rest on him`);
  console.log(`the jump: the feet's tops ${tops} m (his rise ${rise.toFixed(3)} m, within ${within.toFixed(4)} m); ${many.length} jumps with Space held`);
});

/** The keys that walk him along +x and -x, and along +z and -z, while the camera's turn is 0: D and A, S and W. */
const KEYS = { x: ["KeyD", "KeyA"], z: ["KeyS", "KeyW"] } as const;
/** How near a place `walkTo` brings him, in metres. */
const NEAR = 0.5;
/** What a planned hold is cut short by, in metres: a key's change reaches the simulation up to a frame and a tick late. */
const SLACK = 0.45;

/**
 * Walks him along `axis` to `target`, to within `NEAR`, while the camera's turn is 0, and gives him as he stands
 * there. The keys are the keyboard's own, each held for a time: a key held for n ticks carries him n ticks of his
 * walk speed in all (what the easing in leaves out, the easing out adds), so a hold is planned from what is left,
 * cut short by `SLACK`, and the next hold closes the rest, the other way if he went past.
 */
async function walkTo(page: Page, axis: "x" | "z", target: number, pace: { hz: number; walkSpeed: number }): Promise<Soldier> {
  for (let holds = 0; holds < 12; holds += 1) {
    const stood = await soldier(page, (own) => own.speed === 0, `he stands on his way to ${axis} ${target}`);
    const left = target - stood[axis];
    if (Math.abs(left) <= NEAR) return stood;
    const heldTicks = Math.max(1, Math.floor(((Math.abs(left) - SLACK) * pace.hz) / pace.walkSpeed));
    const code = KEYS[axis][left > 0 ? 0 : 1];
    await page.keyboard.down(code);
    await page.waitForTimeout((heldTicks * 1000) / pace.hz);
    await page.keyboard.up(code);
    // The hold's last ticks reach the page before he is asked for again: a short hold may not have moved him yet.
    await more(page, 6);
  }
  throw new Error(`twelve holds did not bring him to ${axis} ${target}`);
}

test("in the yard: up the 0.55 m step from the ground, stopped by the 0.56 m one from the ground, and the aim on a ramp where the cursor points, facing it", async ({ page }) => {
  test.setTimeout(180_000);
  const { movement, floor, shape } = content();
  const size = await open(page);
  const hz = (await report(page)).tickHz;
  const walkSpeed = movement["walk_speed_m_per_s"] ?? 0;
  const radius = movement["body_radius_m"] ?? 0;
  const [low, high, ramp] = [shape("yard_step_055"), shape("yard_step_056"), shape("yard_ramp_steep")];
  // The map's two steps are one the table's step-up gains and one it does not, by a centimetre.
  expect([low.max[1] - floor, high.max[1] - floor, movement["step_up_m"]]).toEqual([0.55, 0.56, 0.55]);
  const start = await soldier(page, (own) => own.speed === 0 && own.grounded, "he stands at the spawn");
  expect([start.x, start.y, start.z]).toEqual([-20, floor, Math.fround(-0.9)]);

  // The camera's turn set to 0 in the panel, and read back as 0, before he walks: then W walks along -z and D along
  // +x, to the last bit, so each leg below goes where the map's numbers say. A panel that does not take the number,
  // or a camera that does not come to it, fails here by name.
  const panel = page.locator("#camera-panel");
  await page.keyboard.press("Backquote");
  await expect(panel).toBeVisible();
  const turn = panel.getByLabel("turn_deg", { exact: true });
  await turn.locator("xpath=following-sibling::output[1]").dispatchEvent("click");
  await panel.getByLabel("turn_deg, typed", { exact: true }).fill("0");
  await page.keyboard.press("Enter");
  await expect(turn, "the panel's turn_deg reads 0").toHaveValue("0");
  await page.keyboard.press("Backquote");
  await expect(panel).toBeHidden();
  await expect.poll(async () => Math.abs((await report(page)).cameraYaw), { message: "the camera's turn comes to 0", timeout: 20_000, intervals: [100] }).toBeLessThan(0.001);
  const pace = { hz, walkSpeed };

  // W to the steps' row, straight along -z.
  const row = (low.min[2] + low.max[2]) / 2;
  const atRow = await walkTo(page, "z", row, pace);
  expect(atRow.x, "W at no turn walks along -z alone").toBe(start.x);
  // D along the row to a stop on the yard's floor, three metres before the 0.55 m step: his full speed on the way
  // is the table's walk speed.
  const rowFrom = await newest(page);
  const before = await walkTo(page, "x", low.min[0] - 3, pace);
  expect(before.z, "D at no turn walks along +x alone").toBe(atRow.z);
  expect([before.grounded, before.y]).toEqual([true, floor]);
  expect(Math.max(...(await since(page, rowFrom)).map((sample) => sample.speed))).toBeCloseTo(walkSpeed, 4);
  // From the ground onto the step, to a stop on its top, short of its far edge.
  const upFrom = await newest(page);
  const onStep = await walkTo(page, "x", low.max[0] - 0.6, pace);
  expect([onStep.grounded, onStep.y, onStep.z]).toEqual([true, Math.fround(low.max[1]), atRow.z]);
  const up = await since(page, upFrom);
  // He walked up: on the ground at every tick, from the yard's floor to the step's top, with no jump.
  expect(up.every((sample) => sample.grounded), "he gains the 0.55 m step on his feet").toBe(true);
  expect(up.every((sample) => sample.y === floor || (sample.y > floor && sample.y <= Math.fround(low.max[1]) && sample.x > low.min[0] - radius - 0.05))).toBe(true);

  // Off its far edge, to a stop on the ground between the two steps.
  const between = await walkTo(page, "x", (low.max[0] + high.min[0]) / 2, pace);
  expect([between.grounded, between.y]).toEqual([true, floor]);
  expect(between.x).toBeGreaterThan(low.max[0] + radius);
  expect(between.x).toBeLessThan(high.min[0] - radius);
  // D into the 0.56 m step's face, from the ground, for a second and a half: he stays on the ground, and his middle
  // comes no nearer the face than his body's radius (a hundredth of a millimetre for the floats).
  const faceFrom = await newest(page);
  await page.keyboard.down("KeyD");
  await more(page, 45);
  await page.keyboard.up("KeyD");
  const stood = await soldier(page, (own) => own.speed === 0, "he stands at the 0.56 m step");
  const face = await since(page, faceFrom);
  const nearest = high.min[0] - radius;
  expect(face.every((sample) => sample.grounded && sample.y === floor), "the 0.56 m step is not gained from the ground").toBe(true);
  expect(Math.max(...face.map((sample) => sample.x))).toBeLessThanOrEqual(nearest + 1e-5);
  expect(stood.x, "he walked up to its face").toBeGreaterThan(nearest - 0.02);

  // S along the face to the lane, D to below the steep ramp: the ramp lies ahead of him, up the picture.
  await walkTo(page, "z", ramp.max[2] + 2.5, pace);
  const below = await walkTo(page, "x", (ramp.min[0] + ramp.max[0]) / 2 + 0.5, pace);
  expect([below.grounded, below.y]).toEqual([true, floor]);
  // The cursor a little left of the picture's middle and below it, inside the dead zone: its ray comes down on the
  // ramp. The ray is the page's own, read off its newest post once the camera rests (two reads apart, the same ray).
  await page.mouse.move(size.width / 2 - 30, size.height / 2 + 20, { steps: 5 });
  let ray = await postedRay(page);
  await expect
    .poll(
      async () => {
        const before = ray;
        await page.waitForTimeout(300);
        ray = await postedRay(page);
        return ray !== null && before !== null && ray.every((part, at) => part === before[at]);
      },
      { message: "the camera rests: the posted ray stands still", timeout: 20_000, intervals: [0] },
    )
    .toBe(true);
  if (ray === null) throw new Error("the page posted no ray");
  const [ox, oy, oz, dx, dy, dz] = ray;
  // The ramp's top face from the map's numbers: from its low edge at the floor it rises toward +x to its height.
  const slope = (ramp.max[1] - ramp.min[1]) / (ramp.max[0] - ramp.min[0]);
  const along = (ramp.min[1] + slope * (ox - ramp.min[0]) - oy) / (dy - slope * dx);
  const meets: Point = [ox + dx * along, oy + dy * along, oz + dz * along];
  expect(along).toBeGreaterThan(0);
  expect(meets[0]).toBeGreaterThan(ramp.min[0] + 0.1);
  expect(meets[0]).toBeLessThan(ramp.max[0] - 0.1);
  expect(meets[2]).toBeGreaterThan(ramp.min[2] + 0.1);
  expect(meets[2]).toBeLessThan(ramp.max[2] - 0.1);
  // The aim the server holds is that point, to the centimetre it is held in; where the same ray would come down on
  // the floor is somewhere else, so an aim cast on the floor would not pass.
  const off = (own: Soldier, point: Point): number => (own.aim === null ? Number.POSITIVE_INFINITY : Math.hypot(own.aim[0] - point[0], own.aim[1] - point[1], own.aim[2] - point[2]));
  const aimed = await soldier(page, (own) => off(own, meets) < 0.01, `the aim is where the cursor's ray meets the ramp, ${meets.map((part) => part.toFixed(3)).join(", ")}`);
  const onFloor = (floor - oy) / dy;
  expect(off(aimed, [ox + dx * onFloor, floor, oz + dz * onFloor])).toBeGreaterThan(0.3);
  expect(aimed.aim?.[1]).toBeGreaterThan(floor + 0.2);
  // He faces it: his facing is the way from his feet to the aim, across the map.
  const toward = Math.atan2((aimed.aim?.[0] ?? 0) - aimed.x, (aimed.aim?.[2] ?? 0) - aimed.z);
  expect(Math.abs(aimed.facing - toward)).toBeLessThan(0.001);
  expect([aimed.x, aimed.z]).toEqual([below.x, below.z]);

  const end = await report(page);
  expect([end.errors, end.messages.refused, end.worker?.drops]).toEqual([0, 0, 0]);
  console.log(`the steps: on the 0.55 m step at y ${onStep.y.toFixed(3)}; at the 0.56 m step's face at x ${stood.x.toFixed(4)} (its face less his radius: ${nearest}), y ${stood.y}`);
  console.log(`the ramp: the cursor's ray meets it at ${meets.map((part) => part.toFixed(3)).join(", ")}; the aim held is ${aimed.aim?.join(", ")}; he faces ${aimed.facing.toFixed(4)} rad, the way to it ${toward.toFixed(4)} rad`);
});
