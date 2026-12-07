// The economy scene's bridge (crates/economy-bridge) as the built page's Worker runs it, without a browser: the glue and
// the WebAssembly a development build writes into packages/economy-scene/pkg/ (build.mjs, buildEconomyBridge), loaded
// in Node from that folder and run through the scene's own host (bridge-host.ts). The rules as they are answer, by the
// tuning table's own numbers and the viewer's own events: the viewer starts with the start credits, the clock moves by
// the ticks taken, one call takes at most a minute of ticks, the silo pays at the end of its period, the free
// harvester's trip pays out, a buy pays the price the rules gave before it (and is refused away from the terminal), and
// the wallet moves by the viewer's money events alone. A building's health is the bench's (his Advisor's ECON-HEALTH
// (a)) and its repair the rules': a hold at its core buys a bot at the rules' price, and each step the bot heals pays the
// viewer a share. The page's codes (codes.ts) are the bridge's, read from lib.rs.
// A rules change that breaks the bridge fails here as it fails the crate's native tests. And the WebAssembly imports
// only its glue's three functions: no clock, no randomness, no call into this machine. Not in tests/node/: that
// project runs before any build.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type * as Glue from "../../../economy-scene/pkg/economy_bridge.js";
import { BENCH_MAP } from "../../../economy-scene/src/bench-map.ts";
import { damageOf, POST_MS, REFUSAL_MS, runHost, ticksPerPost } from "../../../economy-scene/src/bridge-host.ts";
import { EVENT, PLACE, REFUSED } from "../../../economy-scene/src/codes.ts";
import type { SceneView, WorkerToPage } from "../../../economy-scene/src/view.ts";
import { needsBuild } from "../skeleton/report.ts";

const pkg = new URL("../../../economy-scene/pkg/", import.meta.url);

/** The built glue, initialised from the built WebAssembly's bytes; a missing build fails the test. */
async function built(): Promise<typeof Glue> {
  needsBuild();
  // Not a name the type checker follows: the module exists only once a build has made it. Its type is the glue's own.
  const address = new URL("economy_bridge.js", pkg).href;
  const glue = (await import(address)) as typeof Glue;
  glue.initSync({ module: readFileSync(new URL("economy_bridge_bg.wasm", pkg)) });
  return glue;
}

/** The credits of the viewer's events of kind `kind` in the last `step` call. */
function credits(scene: Glue.Scene, kind: number): number[] {
  const found: number[] = [];
  for (let i = 0; i < scene.event_count(); i++) if (scene.event_kind(i) === kind) found.push(scene.event_credits(i));
  return found;
}

/** The viewer's money that his events of the last `step` call moved: in, less out. */
function moved(scene: Glue.Scene): number {
  const sum = (kind: number) => credits(scene, kind).reduce((total, amount) => total + amount, 0);
  return sum(EVENT.SILO) + sum(EVENT.RUN) + sum(EVENT.BUYER_SHARE) + sum(EVENT.REPAIR_SHARE) - sum(EVENT.PAID_HARVESTER) - sum(EVENT.PAID_BOT);
}

/** Steps a tick at a time until `done` holds after a step; fails, naming `what`, if it does not within `limit` ticks. */
function stepUntil(scene: Glue.Scene, limit: number, what: string, done: () => boolean): void {
  for (let taken = 0; taken < limit; taken++) {
    scene.step(1);
    if (done()) return;
  }
  throw new Error(`${what}: not within ${limit} ticks`);
}

test("the viewer starts with the table's start credits; the clock moves by the ticks taken, at most a minute a call", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  expect(scene.tick()).toBe(1);
  expect(scene.start_credits()).toBeGreaterThan(0);
  expect(scene.wallet(), "the start credits alone after the join tick: the table's silo_period lasts more than one tick").toBe(scene.start_credits());
  expect(scene.step(5)).toBe(5);
  expect(scene.tick()).toBe(6);
  expect(scene.step(0)).toBe(0);
  expect(scene.step(4_294_967_295)).toBe(60 * scene.tick_hz());
  expect(scene.tick()).toBe(6 + 60 * scene.tick_hz());
  scene.free();
});

// A tick a call and read from the silo's own event, whatever the period's length: the bench's harvester may pay a run
// in the same span (M1 of the scene's first review pass).
test("the silo pays the viewer at the end of its period, by its own event, and not a tick before", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  const period = scene.silo_period_ticks();
  expect(period, "the table's silo_period lasts more than one tick").toBeGreaterThan(scene.tick());
  while (scene.tick() < period) {
    scene.step(1);
    expect(credits(scene, EVENT.SILO), `tick ${scene.tick()}`).toEqual(scene.tick() < period ? [] : [scene.silo_credits()]);
  }
  scene.free();
});

test("the free harvester's trip pays out: it reaches its point, comes home, and its run pays the viewer what the team's run names", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  const at = (i: number) => [scene.harvester_x(i), scene.harvester_y(i)];
  expect(at(0)).toEqual([scene.place_x(PLACE.STATION), scene.place_y(PLACE.STATION)]);
  let [before, reached] = [scene.wallet(), false];
  stepUntil(scene, 5_000, "the free harvester's first run", () => {
    reached ||= at(0).join() === [scene.point_x(0), scene.point_y(0)].join();
    if (credits(scene, EVENT.RUN).length > 0) return true;
    before = scene.wallet();
    return false;
  });
  expect(reached).toBe(true);
  expect(at(0)).toEqual([scene.place_x(PLACE.STATION), scene.place_y(PLACE.STATION)]);
  const run = credits(scene, EVENT.RUN);
  expect(run).toHaveLength(1);
  expect(run[0]).toBeGreaterThan(0);
  expect(credits(scene, EVENT.RUN_PAID)).toEqual(run);
  expect(scene.wallet() - before).toBe(moved(scene));
  scene.free();
});

test("a buy is refused away from the terminal with the price in hand; at the terminal it pays the price the rules gave before it", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  stepUntil(scene, 20_000, "the wallet holds the next price", () => scene.wallet() >= scene.next_price());
  scene.stand(PLACE.YARD);
  scene.buy_harvester();
  scene.step(1);
  expect(scene.refusal(), "the table's buy_terminal_required: a buy needs the terminal").toBe(REFUSED.WRONG_ZONE);
  expect(credits(scene, EVENT.REFUSED)).toEqual([0]);
  expect(credits(scene, EVENT.PAID_HARVESTER)).toEqual([]);
  expect(scene.harvester_count()).toBe(1);
  const [price, before] = [scene.next_price(), scene.wallet()];
  expect(before).toBeGreaterThanOrEqual(price);
  scene.stand(PLACE.TERMINAL);
  scene.buy_harvester();
  scene.step(1);
  expect(scene.refusal()).toBe(REFUSED.NONE);
  expect(credits(scene, EVENT.PAID_HARVESTER)).toEqual([price]);
  expect(credits(scene, EVENT.HARVESTER_BOUGHT)).toEqual([price]);
  expect(scene.wallet() - before).toBe(moved(scene));
  expect([scene.harvester_count(), scene.harvester_free(0), scene.harvester_free(1)]).toEqual([2, true, false]);
  expect(scene.next_price(), "the next price above the last: the table's harvester_price_step above 0, or a longer price list").toBeGreaterThan(price);
  scene.free();
});

// Calls of many ticks, so the events of every tick of a call count, and a buy when the wallet first holds the price.
test("money changes by the viewer's events alone: over silo pay, runs, a buy and its buyer's share, each call's change is his money in less out", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  const seen = new Set<number>();
  let [wallet, bought] = [scene.wallet(), false];
  for (let call = 0; call < 100; call++) {
    const buying = !bought && scene.wallet() >= scene.next_price();
    scene.stand(buying ? PLACE.TERMINAL : PLACE.YARD);
    if (buying) scene.buy_harvester();
    bought ||= buying;
    expect(scene.step(37)).toBe(37);
    expect(scene.wallet() - wallet, `tick ${scene.tick()}`).toBe(moved(scene));
    for (let i = 0; i < scene.event_count(); i++) seen.add(scene.event_kind(i));
    wallet = scene.wallet();
  }
  expect(scene.harvester_count(), "one buy within 3,700 ticks, by the table's price and pay").toBe(2);
  // A share of 0 makes no event, so the buyer's share shows only with the table's buyer_share_percent above 0.
  for (const kind of [EVENT.SILO, EVENT.RUN, EVENT.BUYER_SHARE, EVENT.PAID_HARVESTER]) {
    expect(seen.has(kind), `kind ${kind} seen (${EVENT.BUYER_SHARE}: the table's buyer_share_percent above 0)`).toBe(true);
  }
  expect(scene.refusal()).toBe(REFUSED.NONE);
  scene.free();
});

// A tick a call, the wallet checked on each: the silo and the harvester pay beside the repair.
test("a building's health: damage lowers it, a hold at its core buys a bot at the rules' price, and each healing step pays the viewer a share until it is whole", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  const [max, price] = [scene.building_max(), scene.repair_bot_price()];
  const hurt = Math.floor(max / 4);
  expect(scene.wallet(), "the start credits buy a bot: the table's start_credits at least its repair_bot_price").toBeGreaterThanOrEqual(price);
  scene.damage(0, hurt);
  expect(scene.building_health(0)).toBe(max - hurt);
  let wallet = scene.wallet();
  const paidFor = () => {
    expect(scene.wallet() - wallet, `tick ${scene.tick()}`).toBe(moved(scene));
    wallet = scene.wallet();
  };
  scene.stand(PLACE.CORE_0);
  scene.hold(true);
  stepUntil(scene, 60 * scene.tick_hz(), "the hold's bot", () => {
    paidFor();
    return credits(scene, EVENT.BOT_BUILT).length > 0;
  });
  expect(credits(scene, EVENT.BOT_BUILT)).toEqual([price]);
  expect(credits(scene, EVENT.PAID_BOT)).toEqual([price]);
  expect([scene.building_bots(0), scene.refusal(), scene.building_health(0)], "no repair before the bot").toEqual([1, REFUSED.NONE, max - hurt]);
  expect([1, 2, scene.building_count(), 256, 4_294_967_295].map((i) => scene.building_bots(i)), "the bot at core 0 alone").toEqual([0, 0, 0, 0, 0]);
  scene.hold(false);
  let health = scene.building_health(0);
  stepUntil(scene, max, "whole again", () => {
    paidFor();
    expect(scene.building_health(0), `tick ${scene.tick()}`).toBeGreaterThan(health);
    health = scene.building_health(0);
    const shares = credits(scene, EVENT.REPAIR_SHARE).map((amount) => amount > 0);
    expect(shares, `tick ${scene.tick()}: one share of at least 1, by the bench's REPAIR_PAYOUT times the table's bot_repair_percent at least 100`).toEqual([true]);
    return health === max;
  });
  scene.step(1);
  expect([credits(scene, EVENT.REPAIR_SHARE), scene.building_health(0)], "whole: no repair, no pay").toEqual([[], max]);
  scene.free();
});

test("numbers past the last give nothing, and a place no number names stands nowhere: 200, and 257 taken whole", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  expect([scene.harvester_x(200), scene.harvester_y(1), scene.harvester_free(255)]).toEqual([0, 0, false]);
  expect([scene.event_kind(9_999), scene.event_credits(65_535)]).toEqual([EVENT.OTHER, 0]);
  // Place 3 is building 0's core: the first place past the cores is 3 more than the buildings.
  const past = PLACE.CORE_0 + scene.building_count();
  expect([scene.place_x(200), scene.place_y(past), scene.point_x(scene.point_count()), scene.point_y(9)]).toEqual([0, 0, 0, 0]);
  const count = scene.building_count();
  for (const i of [count, 9, 4_294_967_295]) {
    scene.damage(i, 1);
    expect([scene.building_health(i), scene.building_bots(i)], `building ${i}`).toEqual([0, 0]);
  }
  expect(Array.from({ length: count }, (_, i) => scene.building_health(i)), "damage past the last hurts no building").toEqual(Array.from({ length: count }, () => scene.building_max()));
  expect(scene.wallet()).toBeLessThan(scene.next_price());
  scene.stand(200);
  scene.buy_harvester();
  scene.step(1);
  expect(scene.refusal(), "the table's buy_terminal_required: a buy needs the terminal").toBe(REFUSED.WRONG_ZONE);
  // 257 too: the member takes the number whole, so 256 + the terminal names no place (Mustafa's bug (c), 7 December).
  scene.stand(257);
  scene.buy_harvester();
  scene.step(1);
  expect(scene.refusal()).toBe(REFUSED.WRONG_ZONE);
  scene.free();
});

test("each member that took a byte or two takes the number whole: 256 + a valid index names nothing, 65,536 + one for the events", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  stepUntil(scene, 60 * scene.tick_hz(), "harvester 0 off x 0", () => scene.harvester_x(0) !== 0);
  const paid = () => Array.from({ length: scene.event_count() }, (_, i) => scene.event_credits(i)).findIndex((credits) => credits > 0);
  stepUntil(scene, 600 * scene.tick_hz(), "an event with credits", () => paid() >= 0);
  const event = paid();
  // Each valid read first, none 0 or false, so a member that still wrapped could not pass for one that gives nothing.
  const valid = { x: scene.harvester_x(0), y: scene.harvester_y(0), free: scene.harvester_free(0), kind: scene.event_kind(event), credits: scene.event_credits(event), placeX: scene.place_x(PLACE.CORE_1), placeY: scene.place_y(PLACE.TERMINAL), pointX: scene.point_x(0), pointY: scene.point_y(1) };
  for (const [read, value] of Object.entries(valid)) expect(value === 0 || value === false, `${read} at a valid index`).toBe(false);
  const wide = { x: scene.harvester_x(256), y: scene.harvester_y(256), free: scene.harvester_free(256), kind: scene.event_kind(65_536 + event), credits: scene.event_credits(65_536 + event), placeX: scene.place_x(256 + PLACE.CORE_1), placeY: scene.place_y(256 + PLACE.TERMINAL), pointX: scene.point_x(256), pointY: scene.point_y(257) };
  // Soft, so the stand below is checked too when a read fails.
  expect.soft(wide).toEqual({ x: 0, y: 0, free: false, kind: EVENT.OTHER, credits: 0, placeX: 0, placeY: 0, pointX: 0, pointY: 0 });
  // 256 + building 0's core is no core: a hold there sends nothing (259, since 257, the terminal on the old glue, sent
  // no hold either). The start credits cover a bot, so on a core the hold would show its progress after a tick.
  scene.stand(256 + PLACE.CORE_0);
  scene.hold(true);
  scene.step(1);
  expect([scene.hold_progress(), scene.building_bots(0)]).toEqual([0, 0]);
  // The scene plan's condition 6: the glue hands a number over as it is, and the WebAssembly reads it as a 32-bit
  // integer (the JS API's ToInt32, read unsigned), so 2^32 + 1 reads 1 and NaN reads 0. The host's guard sends only
  // whole numbers in range (view.ts).
  expect([scene.place_y(2 ** 32 + PLACE.TERMINAL), scene.harvester_free(Number.NaN)]).toEqual([scene.place_y(PLACE.TERMINAL), true]);
  scene.free();
});

test("the page's codes are the bridge's, name by name and value by value, both ways (lib.rs read as text)", () => {
  const source = readFileSync(new URL("../../../../crates/economy-bridge/src/lib.rs", import.meta.url), "utf8");
  // Every `const NAME: u8` line, at any indent and of any visibility: the strict match below fails a hidden one by name.
  const lines = source.split("\n").filter((line) => /\bconst [A-Z][A-Z0-9_]*: u8\b/.test(line));
  const bridge = new Map<string, number>();
  for (const line of lines) {
    const match = /^pub const ((?:PLACE|EVENT|REFUSED)_[A-Z0-9_]+): u8 = (\d+);$/.exec(line);
    expect(match, line).not.toBeNull();
    bridge.set(match?.[1] ?? line, Number(match?.[2]));
  }
  const page = new Map<string, number>();
  for (const [group, codes] of Object.entries({ PLACE, EVENT, REFUSED })) {
    for (const [name, value] of Object.entries(codes)) page.set(`${group}_${name}`, value);
  }
  expect(bridge.size).toBe(lines.length);
  expect(Object.fromEntries(page)).toEqual(Object.fromEntries(bridge));
  for (const group of ["PLACE", "EVENT", "REFUSED"]) {
    const values = [...bridge].filter(([name]) => name.startsWith(`${group}_`)).map(([, value]) => value);
    expect(new Set(values).size, `${group}'s values are distinct`).toBe(values.length);
  }
});

test("the scene's host runs the real bridge: the map first, then a view a post, and each of the page's commands on the glue", async () => {
  const { Scene } = await built();
  const probe = new Scene();
  const at = (x: number, y: number) => ({ x, y });
  const map = {
    kind: "map",
    places: Object.values(PLACE).map((place) => at(probe.place_x(place), probe.place_y(place))),
    points: Array.from({ length: probe.point_count() }, (_, i) => at(probe.point_x(i), probe.point_y(i))),
    buildings: probe.building_count(),
    buildingMax: probe.building_max(),
    repairBotPrice: probe.repair_bot_price(),
    botsPerBuilding: probe.bots_per_building(),
  };
  const [start, step, max] = [probe.start_credits(), ticksPerPost(probe.tick_hz()), probe.building_max()];
  // The posts that REFUSAL_MS of the rules' ticks take.
  const wordsPosts = Math.ceil(Math.round((probe.tick_hz() * REFUSAL_MS) / 1000) / step);
  probe.free();
  // The plan view's layout test reads a copy of this map (bench-map.ts): it is this map.
  expect(BENCH_MAP).toEqual(map);
  const whole = Array.from({ length: map.buildings }, () => ({ health: max, bots: 0 }));
  const posted: WorkerToPage[] = [];
  let run = () => {};
  let stops = 0;
  const handle = runHost(
    () => new Scene(),
    (message) => posted.push(message),
    (ms, tick) => {
      expect(ms).toBe(POST_MS);
      run = tick;
      return () => stops++;
    },
  );
  const views = () => posted.filter((message): message is SceneView => message.kind === "view");
  const last = (): SceneView => {
    const view = views().at(-1);
    if (view === undefined) throw new Error("no view yet");
    return view;
  };
  expect(posted[0]).toEqual(map);
  expect(last()).toMatchObject({ tick: 1, wallet: start, place: PLACE.YARD, holding: false, lastAsk: "none", holdProgress: 0, refusal: REFUSED.NONE, buildings: whole });
  expect(last().harvesters.map(({ free }) => free)).toEqual([true]);
  // A buy in the yard is refused for the zone. A command posts no view: the next step does.
  handle({ kind: "buy" });
  expect(views()).toHaveLength(1);
  run();
  expect(last()).toMatchObject({ tick: 1 + step, lastAsk: "buy", refusal: REFUSED.WRONG_ZONE });
  // Numbers the host drops: 257 names no place, 2^32 + 1 is building 1 to the glue, and a building past the map's count.
  for (const data of [{ kind: "stand", place: 257 }, { kind: "damage", building: 2 ** 32 + 1 }, { kind: "damage", building: map.buildings }]) handle(data);
  run();
  expect(last()).toMatchObject({ place: PLACE.YARD, buildings: whole });
  handle({ kind: "damage", building: 0 });
  run();
  expect(last().buildings[0]).toEqual({ health: max - damageOf(max), bots: 0 });
  // A hold at building 0's core: its progress in thousandths is 0 before the hold, rises while held, never above
  // 1,000, and is 0 once the bot is built at the rules' price.
  handle({ kind: "stand", place: PLACE.CORE_0 });
  run();
  expect(last()).toMatchObject({ place: PLACE.CORE_0, holdProgress: 0 });
  handle({ kind: "hold", on: true });
  const progress: number[] = [];
  for (let runs = 0; runs < 100 && last().buildings[0]?.bots === 0; runs++) {
    run();
    progress.push(last().holdProgress);
  }
  expect(last()).toMatchObject({ holding: true, lastAsk: "hold", holdProgress: 0, refusal: REFUSED.NONE });
  expect(last().buildings[0]?.bots).toBe(1);
  expect(last().events).toContainEqual({ kind: EVENT.PAID_BOT, credits: map.repairBotPrice });
  const held = progress.slice(0, -1);
  expect(held.length).toBeGreaterThan(1);
  held.forEach((thousandths, i) => {
    expect(thousandths).toBeGreaterThan(held[i - 1] ?? 0);
    expect(thousandths).toBeLessThanOrEqual(1000);
  });
  // A second hold there, after a release and a step: the wallet holds no second bot's price, so the rules refuse it at
  // its end. Its words stand while E stays down, past REFUSAL_MS, and go REFUSAL_MS after the release.
  handle({ kind: "hold", on: false });
  run();
  expect(last().wallet, "the bot's price spent: the wallet holds no second one").toBeLessThan(map.repairBotPrice);
  handle({ kind: "hold", on: true });
  for (let runs = 0; runs < 100 && last().refusal === REFUSED.NONE; runs++) run();
  expect(last()).toMatchObject({ holding: true, lastAsk: "hold", refusal: REFUSED.NO_MONEY });
  for (let runs = 0; runs <= wordsPosts; runs++) run();
  expect(last()).toMatchObject({ holding: true, lastAsk: "hold", refusal: REFUSED.NO_MONEY });
  handle({ kind: "hold", on: false });
  for (let runs = 1; runs < wordsPosts; runs++) run();
  expect(last().lastAsk, "less than REFUSAL_MS after the release").toBe("hold");
  run();
  expect(last()).toMatchObject({ holding: false, lastAsk: "none" });
  // At the terminal once the wallet holds the price the view shows: a buy pays exactly that price.
  handle({ kind: "stand", place: PLACE.TERMINAL });
  for (let runs = 0; runs < 4000 && last().wallet < last().nextPrice; runs++) run();
  const before = last();
  expect(before.wallet).toBeGreaterThanOrEqual(before.nextPrice);
  handle({ kind: "buy" });
  run();
  expect(last()).toMatchObject({ place: PLACE.TERMINAL, holding: false, lastAsk: "buy", refusal: REFUSED.NONE });
  expect(last().events).toContainEqual({ kind: EVENT.PAID_HARVESTER, credits: before.nextPrice });
  expect(last().harvesters.map(({ free }) => free)).toEqual([true, false]);
  expect(stops).toBe(0);
});

test("the bridge's WebAssembly imports only its glue's three functions: no clock, no randomness, no call into this machine", () => {
  needsBuild();
  // Copied into a plain ArrayBuffer: the type checker refuses a Buffer here, whose memory may be shared.
  const bytes = new Uint8Array(readFileSync(new URL("economy_bridge_bg.wasm", pkg)));
  const imports = WebAssembly.Module.imports(new WebAssembly.Module(bytes));
  expect(imports.map(({ module, name, kind }) => `${module} ${name} ${kind}`).sort()).toEqual([
    "./economy_bridge_bg.js __wbg_Error_208446807d0d1e30 function",
    "./economy_bridge_bg.js __wbg___wbindgen_throw_4c88d8bf264fd984 function",
    "./economy_bridge_bg.js __wbindgen_init_externref_table function",
  ]);
  // Each is a function of the glue's own import object, not one the page or the machine hands in.
  const glue = readFileSync(new URL("economy_bridge.js", pkg), "utf8");
  for (const { name } of imports) expect(glue, name).toContain(`${name}: function(`);
});
