import { BLOCK_BYTES, BLOCK_LAYOUT, LAYOUT_HASH } from "@shamble/types";
import { afterEach, describe, expect, test, vi } from "vitest";
import { type KeySource, NO_WISH, type WishSource, WorkerLink } from "./worker-link.ts";
import type { PageToWorker, WorkerStats } from "@shamble/sim-worker";

/**
 * A block as the Worker sends it: the tick and the layout's hash, then `rest` at the layout's places: the echo (held,
 * four words of counts) and, right behind it, the link's counts.
 */
function block(tick: number, hash = LAYOUT_HASH, bytes: number = BLOCK_BYTES, rest: readonly number[] = []): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes);
  const view = new DataView(buffer);
  [tick, hash].forEach((word, at) => view.setUint32(4 * at, word, true));
  rest.forEach((word, at) => view.setUint32(BLOCK_LAYOUT.echo.offset + 4 * at, word, true));
  return buffer;
}

/**
 * The keys as the link reads them: these held, each word of counts its own number, changed `changes` times so far and
 * last at `changedAt`.
 */
const keys = (held = 0, changedAt = 0, changes = 0): KeySource => ({ held, changedAt, changes, word: (index) => 10 + index });
const NO_KEYS = keys();
/** A move and a cursor ray, each of the seven numbers its own, so that one posted in another's place shows. */
const WISH: WishSource = { move: 0x259c, ox: 1.5, oy: 12, oz: -3.25, dx: 0.25, dy: -1, dz: 0.5 };

const STATS: WorkerStats = {
  ticks: 5,
  wakes: 6,
  maxTicksInOneWake: 1,
  drops: 0,
  droppedMs: 0,
  pauses: 0,
  stalePosts: 0,
  latenessP50: 0.5,
  latenessP99: 1,
  latenessMax: 1,
  copyP50: Number.NaN,
  copyP99: Number.NaN,
  blockBytes: 8,
  poolMisses: 0,
  poolRefused: 0,
  undetached: 0,
  hardwareConcurrency: 8,
  crossOriginIsolated: false,
};

function setUp() {
  const sent: { message: PageToWorker; transfer: ArrayBuffer[] }[] = [];
  const clock = { now: 10_000 };
  const port = { terminated: 0 };
  const link = new WorkerLink(
    { postMessage: (message, transfer) => sent.push({ message, transfer }), terminate: () => (port.terminated += 1) },
    () => clock.now,
  );
  const ready = () => link.onMessage({ type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 });
  const deliver = (tick: number) => link.onMessage({ type: "block", buffer: block(tick), dueAt: 0, startAt: 0, doneAt: clock.now - 2 });
  return { link, sent, clock, port, ready, deliver };
}

// The shot: a block's shots are taken the moment it arrives, so a block that no frame ever draws (three come between
// two frames, and only two are drawn between) loses none.
test("every block's shots are taken as it arrives, also those of blocks no frame picks", () => {
  const { link, ready } = setUp();
  ready();
  const shots = BLOCK_LAYOUT.shots;
  const withShots = (tick: number, count: number): ArrayBuffer => {
    const buffer = block(tick);
    const view = new DataView(buffer);
    view.setUint32(BLOCK_LAYOUT.header.offset + BLOCK_LAYOUT.header.fields.shot_count.offset, count, true);
    for (let at = 0; at < count; at += 1) view.setUint32(shots.offset + at * shots.stride + shots.fields.shooter.offset, 100 + tick, true);
    return buffer;
  };
  for (let tick = 1; tick <= 5; tick += 1) link.onMessage({ type: "block", buffer: withShots(tick, tick % 2), dueAt: 0, startAt: 0, doneAt: 0 });
  // Five blocks, three of them with a shot, before any frame: the pool holds all three, oldest first.
  expect([link.shots.taken, link.shots.waiting]).toEqual([3, 3]);
  expect([0, 1, 2].map((k) => link.shots.shooter(k))).toEqual([101, 103, 105]);
});

// The tools read the newest block between frames (the readout, the browser tests' report). The picked pair is a
// frame's own: once a frame has posted, a block of the pair may have gone back to the Worker, and its view then reads
// nothing (seen on the page: the soldier's rows read as none every second time). The newest held block never has.
test("between frames the newest block's view always reads its block, also after the picked pair's blocks went back", () => {
  const sent: PageToWorker[] = [];
  const clock = { now: 10_000 };
  // A port that gives the buffers away as a real one does: what is posted with a message is empty afterwards here.
  const link = new WorkerLink(
    {
      postMessage: (message, transfer) => {
        sent.push(message);
        for (const buffer of transfer) structuredClone(buffer, { transfer: [buffer] });
      },
      terminate: () => undefined,
    },
    () => clock.now,
  );
  link.onMessage({ type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 });
  let emptied = 0;
  let tick = 0;
  // Frames of every length: one to seven blocks arrive between two of them, 234 blocks in all.
  for (let frame = 0; frame < 60; frame += 1) {
    link.frame(NO_KEYS, WISH);
    link.pick();
    const picked = link.newer;
    for (let more = 0; more < 1 + (frame % 7); more += 1) {
      tick += 1;
      clock.now += 33;
      link.onMessage({ type: "block", buffer: block(tick), dueAt: clock.now - 3, startAt: clock.now - 2, doneAt: clock.now - 1 });
      const view = link.newestView;
      expect(view?.byteLength, `tick ${tick}`).toBe(BLOCK_BYTES);
      expect(view?.getUint32(BLOCK_LAYOUT.header.fields.tick.offset, true), `tick ${tick}`).toBe(tick);
    }
    link.frame(NO_KEYS, WISH);
    // The pair picked two frames ago is not the tools' to read: some of those views are empty by now.
    if (picked !== null && picked.buffer.byteLength === 0) emptied += 1;
    expect(link.newestView?.byteLength).toBe(BLOCK_BYTES);
  }
  expect(tick).toBe(234);
  expect(emptied).toBeGreaterThan(20);
  expect(sent.length).toBe(120);
});

test("it starts the Worker on the bundle, given away with the post, and posts no input before the Worker is ready", () => {
  const { link, sent, ready } = setUp();
  const bundle = new ArrayBuffer(16);
  link.start(4096, bundle);
  link.frame(NO_KEYS, NO_WISH);
  expect(sent).toHaveLength(1);
  expect(sent[0]?.message).toEqual({ type: "start", padBytes: 4096, bundle });
  // The very buffer, and in the transfer list: the bytes move to the Worker and are not copied.
  expect(sent[0]?.message.type === "start" && sent[0].message.bundle).toBe(bundle);
  expect(sent[0]?.transfer).toHaveLength(1);
  expect(sent[0]?.transfer[0]).toBe(bundle);
  expect(ready()).toBe("");
  expect(link).toMatchObject({ ready: true, blockBytes: BLOCK_BYTES, tickHz: 30 });
});

test("it keeps the three newest blocks and sends the older ones back with the next frame's input", () => {
  // Netcode-architect's B5: three are held (the frame is drawn between two of them, and the third is the one the
  // render time has not reached yet); the fourth-newest goes back, once.
  const { link, sent, ready, deliver } = setUp();
  ready();
  expect([link.held, link.newest, link.newestView]).toEqual([0, null, null]);
  const blocks = [1, 2, 3, 4, 5].map((tick) => (deliver(tick), link.newest));
  expect(link).toMatchObject({ blocks: 5, tick: 5, held: 3 });
  expect(link.newest).toBe(blocks[4]);
  // The tools' view of the newest block is the view of that buffer, readable now, between frames: five blocks came
  // and none has gone back yet.
  expect(link.newestView?.buffer).toBe(blocks[4]);
  expect(link.newestView?.byteLength).toBeGreaterThan(0);
  // The post holds the move and the cursor's ray as they were given, each number in its own field.
  link.frame(keys(0x8001), WISH);
  expect(sent.at(-1)).toEqual({
    message: {
      type: "input",
      post: 1,
      held: 0x8001,
      p0: 10,
      p1: 11,
      p2: 12,
      p3: 13,
      move: 0x259c,
      ox: 1.5,
      oy: 12,
      oz: -3.25,
      dx: 0.25,
      dy: -1,
      dz: 0.5,
      viewTick: 0,
      viewFraction: 0,
      returned: [blocks[0], blocks[1]],
    },
    transfer: [blocks[0], blocks[1]],
  });
  // The three it keeps are whole: a block that went back was given away, and its buffer is the Worker's again.
  expect(blocks.slice(2).map((block) => block?.byteLength)).toEqual([BLOCK_BYTES, BLOCK_BYTES, BLOCK_BYTES]);
  // One message per frame, each with the next post number, and a returned buffer goes back once. Without a wish
  // the post says no move and no ray, and before the first pick no view time: nine zeros.
  link.frame(NO_KEYS, NO_WISH);
  const none = { move: 0, ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0, viewTick: 0, viewFraction: 0 };
  expect(sent.at(-1)?.message).toEqual({ type: "input", post: 2, held: 0, p0: 10, p1: 11, p2: 12, p3: 13, ...none, returned: [] });
  expect(link.posts).toBe(2);
  expect(link.delivery.count).toBe(5);
  expect(link.delivery.max()).toBe(2);
  // Each post has a list of its own, exactly as long as it needs, and a list given away is never touched again.
  const given = sent.slice(-2).map((entry) => entry.transfer);
  deliver(6);
  link.frame(NO_KEYS, NO_WISH);
  expect(sent.at(-1)?.transfer).toEqual([blocks[2]]);
  expect(given).toEqual([[blocks[0], blocks[1]], []]);
  // No buffer went back twice.
  const back = sent.flatMap((entry) => entry.transfer);
  expect(new Set(back).size).toBe(back.length);
});

test("each frame is drawn between two held blocks, picked by the times their ticks were due", () => {
  // The link's half of the blend (the rule itself is blend.ts's, and blend.test.ts holds it): `pick` gives the views
  // made when the blocks arrived, the pair by the due times on the block messages, and nothing before a block came.
  // And each pick's view time, which the next post carries: its ray is made from the picture that frame drew.
  const { link, clock, ready, sent } = setUp();
  const viewTime = (): number[] => {
    link.frame(NO_KEYS, WISH);
    const post = sent.at(-1)?.message;
    return post?.type === "input" ? [post.viewTick, post.viewFraction] : [];
  };
  ready();
  link.pick();
  expect([link.older, link.newer, link.blend, ...viewTime()]).toEqual([null, null, 0, 0, 0]);
  const period = 1000 / 30;
  // Three ticks due one period apart, each arriving the moment it is due: no allowance for late blocks.
  const due = (tick: number): number => 20_000 + tick * period;
  for (const tick of [1, 2, 3]) {
    clock.now = due(tick);
    link.onMessage({ type: "block", buffer: block(tick), dueAt: due(tick), startAt: due(tick), doneAt: due(tick) });
  }
  expect(link.allowanceMs).toBe(0);
  const tickOf = (view: DataView | null): number | null => (view === null ? null : view.getUint32(0, true));
  // A quarter of a period after tick 3 was due the render time lies a quarter of the way from tick 2 to tick 3.
  clock.now = due(3) + period / 4;
  link.pick();
  expect([tickOf(link.older), tickOf(link.newer)]).toEqual([2, 3]);
  expect(link.blend).toBeCloseTo(0.25, 9);
  expect(viewTime()).toEqual([2, 0x4000]);
  // The views are the blocks' own, made once: two picks hand out the same two.
  const [older, newer] = [link.older, link.newer];
  link.pick();
  expect([link.older, link.newer]).toEqual([older, newer]);
  expect(link.older).toBe(older);
  // Past the newest block's due time by a whole period, nothing newer is held: the newest, whole.
  clock.now = due(3) + period + 1;
  link.pick();
  expect([tickOf(link.older), tickOf(link.newer), link.blend]).toEqual([3, 3, 1]);
  expect(viewTime()).toEqual([3, 0]);
  // A fourth block sends the oldest back, and with it the picked views are let go until the next pick: no view of
  // a block on its way back is kept.
  clock.now = due(4);
  link.onMessage({ type: "block", buffer: block(4), dueAt: due(4), startAt: due(4), doneAt: due(4) });
  expect([link.older, link.newer]).toEqual([null, null]);
  // The post of the frame drawn before it still names that frame's view.
  expect(viewTime()).toEqual([3, 0]);
  // The render time is exactly tick 3's due time now: the pair is 3 and 4, at tick 3. The frame before drew tick 3
  // whole, so nothing moved between the two frames.
  link.pick();
  expect([tickOf(link.older), tickOf(link.newer)]).toEqual([3, 4]);
  expect(link.blend).toBeCloseTo(0, 9);
  // Between two blocks the fraction is never 0: that would be the older one whole.
  expect(viewTime()).toEqual([3, 1]);
});

test("the owner's soldier, stamina, flags, gun, rounds and reload are read once from every block", () => {
  const { link, ready } = setUp();
  ready();
  expect([link.ownSoldier, link.ownStamina, link.ownFlags]).toEqual([0xffff_ffff, 0, 0]);
  const own = BLOCK_LAYOUT.own;
  const buffer = block(1);
  const view = new DataView(buffer);
  // His row's id (slot 3, generation 2), a little over half a bar, his sprint locked and an aim held.
  view.setUint32(own.offset + own.fields.soldier.offset, (3 << 16) | 2, true);
  view.setUint8(own.offset + own.fields.stamina.offset, 130);
  view.setUint8(own.offset + own.fields.own_flags.offset, 3);
  // His second gun in hand, seven rounds, and 2,100 units of a reload left.
  view.setUint8(own.offset + own.fields.gun.offset, 1);
  view.setUint32(own.offset + own.fields.rounds.offset, 7, true);
  view.setUint32(own.offset + own.fields.reload.offset, 2_100, true);
  link.onMessage({ type: "block", buffer, dueAt: 0, startAt: 0, doneAt: 0 });
  expect([link.ownSoldier, link.ownStamina, link.ownFlags]).toEqual([0x0003_0002, 130, 3]);
  expect([link.reload.gun, link.reload.rounds, link.reload.rest]).toEqual([1, 7, 2_100]);
  // The slot is the id's high 16 bits, the generation its low 16.
  expect([link.ownSoldier >>> 16, link.ownSoldier & 0xffff]).toEqual([3, 2]);
});

test("the first block of every Worker start is checked, also after blocks were accepted", () => {
  const { link, ready, deliver } = setUp();
  ready();
  deliver(1);
  // The Worker starts again (a reload of the Worker, later a rejoin): its first block is checked anew.
  ready();
  expect(link.onMessage({ type: "block", buffer: block(1, 0), dueAt: 0, startAt: 0, doneAt: 0 })).toContain("layout-hash");
  expect(link.blocks).toBe(1);
});

test("a Worker that starts again has used no post yet: its first blocks are not behind the old one's last", () => {
  const { link, ready } = setUp();
  ready();
  const tick = (postUsed: number) =>
    link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH, BLOCK_BYTES, [0, 0, 0, 0, 0, 0, 0, 0, postUsed]), dueAt: 0, startAt: 0, doneAt: 0 });
  tick(9);
  ready();
  tick(0);
  tick(12);
  expect([link.olderPosts, link.postUsed]).toEqual([0, 12]);
});

test("each block's held keys are checked against the post its tick used", () => {
  const { link, ready } = setUp();
  ready();
  const tick = (held: number, postUsed: number) =>
    link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH, BLOCK_BYTES, [held, 0, 0, 0, 0, 0, 0, 0, postUsed]), dueAt: 0, startAt: 0, doneAt: 0 });
  // Before any post was used the server holds nothing, and that is right.
  tick(0, 0);
  link.frame(keys(0b01), NO_WISH);
  link.frame(keys(0b11), NO_WISH);
  tick(0b01, 1);
  tick(0b11, 2);
  tick(0b11, 2);
  expect(link.wrongKeys).toBe(0);
  // Post 2's number with post 1's keys: a key that came back, or one that came up late.
  tick(0b01, 2);
  expect(link.wrongKeys).toBe(1);
  // A post the link no longer remembers (64 newer ones since) is not judged.
  for (let post = 3; post <= 66; post += 1) link.frame(keys(0), NO_WISH);
  tick(0b100, 2);
  tick(0b100, 66);
  expect(link.wrongKeys).toBe(2);
  // A hidden tab: the Worker lets go of every key, whatever the post it still holds said.
  link.frame(keys(0b1000), NO_WISH);
  link.visibility(true);
  tick(0, 67);
  expect(link.wrongKeys).toBe(2);
});

test("a first block of another layout is refused, and the failure is said once", () => {
  const { link, sent, ready } = setUp();
  ready();
  const reason = link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH ^ 1), dueAt: 0, startAt: 0, doneAt: 0 });
  expect(reason).toContain("layout-hash");
  expect(link).toMatchObject({ blocks: 0, newest: null, failure: reason });
  link.frame(NO_KEYS, NO_WISH);
  expect(sent).toHaveLength(0);
  // One cause is one error: what still arrives after the failure is ignored, a good block too.
  expect(link.onMessage({ type: "block", buffer: block(2, LAYOUT_HASH ^ 1), dueAt: 0, startAt: 0, doneAt: 0 })).toBe("");
  expect(link.onMessage({ type: "block", buffer: block(3), dueAt: 0, startAt: 0, doneAt: 0 })).toBe("");
  expect(link).toMatchObject({ blocks: 0, newest: null, failure: reason });
});

test("a block of the wrong length, an error from the Worker and an unknown message each end the match and stop the Worker", () => {
  for (const [message, said] of [
    [{ type: "block", buffer: block(1, LAYOUT_HASH, BLOCK_BYTES + 4), dueAt: 0, startAt: 0, doneAt: 0 }, "a block of 4116 bytes, not 4112"],
    [{ type: "error", message: "unreachable executed" }, "unreachable executed"],
    // An error longer than any text this build's Worker tells (a whole panic buffer after its lead, 1,040 code
    // units): the page says its own fixed sentence, never the long text.
    [{ type: "error", message: "e".repeat(1041) }, "the Worker sent a message the page does not know"],
    [{ type: "surprise" }, "the Worker sent a message the page does not know"],
    [{ type: "report", stats: { ticks: 5 } }, "the Worker sent a message the page does not know"],
    [null, "the Worker sent a message the page does not know"],
  ] as const) {
    const { link, port, ready } = setUp();
    ready();
    expect(link.onMessage(message), JSON.stringify(message)).toBe(said);
    expect(link.failure).toBe(said);
    expect(port.terminated).toBe(1);
  }
});

test("the match ends once, whoever ends it first, and nothing is posted to the Worker after that", () => {
  // The Worker's own error event (boot.ts) ends the match through the link, so the link knows too.
  const { link, sent, port, ready, deliver } = setUp();
  ready();
  deliver(1);
  expect(link.end("the Worker failed")).toBe(true);
  expect(link.failure).toBe("the Worker failed");
  expect(port.terminated).toBe(1);
  // A second cause is not a second error: the page counts and shows only the first.
  expect(link.end("another reason")).toBe(false);
  expect(link.onMessage({ type: "error", message: "late" })).toBe("");
  expect(link.failure).toBe("the Worker failed");
  expect(port.terminated).toBe(1);
  const before = sent.length;
  link.frame(NO_KEYS, NO_WISH);
  link.requestReport();
  link.visibility(true);
  link.visibility(false);
  expect(sent).toHaveLength(before);
  expect(link).toMatchObject({ posts: 0, pauses: 0, lastPause: null });
  // An end without a reason still is an end.
  const other = setUp();
  expect(other.link.end("")).toBe(true);
  expect(other.link.failure).not.toBe("");
  expect(other.link.end("again")).toBe(false);
});

test("the Worker's own error event ends the match with the browser's text cut to the Worker's bound for a thrown text", () => {
  const long = setUp();
  long.ready();
  // 1 MiB of the browser's text: its start and the mark, 512 code units in all.
  const said = long.link.workerError("w".repeat(1 << 20));
  expect([said.length, said.endsWith("..."), long.link.failure === said, long.port.terminated]).toEqual([512, true, true, 1]);
  // A second cause after the end is no second error.
  expect(long.link.workerError("again")).toBe("");
  // A short text whole; an event with an empty text, or with none (a script that did not load gives a plain event,
  // whose `message` is undefined), says so.
  const short = setUp();
  expect(short.link.workerError("Failed to load the Worker's script")).toBe("Failed to load the Worker's script");
  const none = setUp();
  expect(none.link.workerError("")).toBe("the Worker failed");
  const plain = setUp();
  expect(plain.link.workerError(undefined)).toBe("the Worker failed");
});

test("what the link knows can be read and not written from outside", () => {
  const { link, ready, deliver } = setUp();
  ready();
  deliver(3);
  expect(link).toMatchObject({ ready: true, blockBytes: BLOCK_BYTES, tickHz: 30, blocks: 1, tick: 3, posts: 0, failure: "", stats: null, pauses: 0 });
  const open = link as unknown as Record<string, unknown>;
  const read = ["ready", "blockBytes", "tickHz", "blocks", "tick", "posts", "failure", "stats", "lastPause", "pauses"];
  for (const name of [...read, "echo", "echoHeld", "sent", "received", "refused", "postUsed", "keyToTick"]) {
    expect(() => (open[name] = 99), name).toThrow(TypeError);
  }
  expect(link).toMatchObject({ ready: true, blocks: 1, tick: 3, failure: "" });
});

test("a pause is recorded with the ticks that ran while the tab was hidden", () => {
  const { link, sent, clock, ready, deliver } = setUp();
  ready();
  deliver(30);
  link.visibility(true);
  clock.now += 61_000;
  link.visibility(false);
  expect(link.lastPause).toEqual({ hiddenMs: 61_000, ticksWhileHidden: 0 });
  expect(sent.map((entry) => entry.message)).toEqual([{ type: "visibility", hidden: true }, { type: "visibility", hidden: false }]);
  // A Worker that ran on while hidden shows up here.
  link.visibility(true);
  deliver(1830);
  link.visibility(false);
  expect(link.lastPause?.ticksWhileHidden).toBe(1800);
  expect(link.pauses).toBe(2);
});

test("the Worker's report is kept", () => {
  const { link, sent, ready } = setUp();
  link.requestReport();
  expect(sent).toHaveLength(0);
  ready();
  link.requestReport();
  expect(sent.at(-1)?.message).toEqual({ type: "report-request" });
  expect(link.onMessage({ type: "report", stats: STATS })).toBe("");
  expect(link.stats).toEqual(STATS);
});

test("the echo and the link's counts are read from every block, and a block too short for them ends the match", () => {
  const { link, ready } = setUp();
  ready();
  // Held: buttons 0 and 5. Counts: button 0 once, button 5 twice. Then sent, received, refused, the post used.
  const first = block(1, LAYOUT_HASH, BLOCK_BYTES, [0x21, 1, 0x0200, 0, 0, 7, 8, 0, 6]);
  expect(link.onMessage({ type: "block", buffer: first, dueAt: 0, startAt: 0, doneAt: 0 })).toBe("");
  expect(link).toMatchObject({ echoHeld: 0x21, sent: 7, received: 8, refused: 0, postUsed: 6, olderPosts: 0 });
  expect([link.echo.presses, link.echo.releases]).toEqual([3, 1]);
  // Every block counts, also one the frame loop never looks at: two more presses of button 0, and both let go.
  for (const count of [2, 3]) link.onMessage({ type: "block", buffer: block(count, LAYOUT_HASH, BLOCK_BYTES, [0, count, 0x0200, 0, 0, 9, 9, 2, 8]), dueAt: 0, startAt: 0, doneAt: 0 });
  expect(link).toMatchObject({ echoHeld: 0, refused: 2, postUsed: 8, olderPosts: 0 });
  expect([link.echo.presses, link.echo.releases, link.echo.takePressed()]).toEqual([5, 5, 0x21]);
  // A tick that used post 7 after a tick used post 8 ran the keys out of order, and so does one across the wrap;
  // the same post again, or a later one, did not. Button 0 held again with no press is counted apart.
  for (const [postUsed, held] of [[7, 1], [7, 1], [0xffff_fffe, 0], [1, 0], [0xffff_ffff, 0]] as const) {
    link.onMessage({ type: "block", buffer: block(4, LAYOUT_HASH, BLOCK_BYTES, [held, 3, 0x0200, 0, 0, 9, 9, 2, postUsed]), dueAt: 0, startAt: 0, doneAt: 0 });
  }
  expect([link.olderPosts, link.echo.heldWithoutPress, link.echo.presses]).toEqual([3, 1, 5]);

  // A Worker whose blocks pass the hash and are shorter than the layout's sections: refused before any read past the header.
  const short = setUp();
  const headerOnly = BLOCK_LAYOUT.header.stride;
  short.link.onMessage({ type: "ready", blockBytes: headerOnly, tickHz: 30 });
  const reason = short.link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH, headerOnly), dueAt: 0, startAt: 0, doneAt: 0 });
  expect(reason).toBe("a block of 16 bytes is shorter than its 4112 bytes of sections");
  expect(short.port.terminated).toBe(1);
});

test("a key change is timed to the start of the first tick whose command was built from a post that held it", () => {
  const { link, ready } = setUp();
  ready();
  const tick = (postUsed: number, startAt: number) =>
    link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH, BLOCK_BYTES, [0, 0, 0, 0, 0, 0, 0, 0, postUsed]), dueAt: startAt, startAt, doneAt: startAt });
  link.frame(keys(0, 0), NO_WISH);
  link.frame(keys(1, 1000, 1), NO_WISH); // post 2 is the first to hold the key that went down at 1000
  tick(1, 1010); // a tick that still ran post 1: not yet
  expect(link.keyToTick.count).toBe(0);
  link.frame(keys(0, 1012, 2), NO_WISH); // a second change while the first is being timed is not timed
  tick(3, 1030); // this tick ran post 3, which held the change: 30 ms after it
  expect([link.keyToTick.count, link.keyToTick.max()]).toEqual([1, 30]);
  tick(3, 1063);
  expect(link.keyToTick.count).toBe(1);
  // The next change is timed again, from its own post on.
  link.frame(keys(1, 2000, 3), NO_WISH);
  tick(3, 2001);
  tick(4, 2040);
  expect([link.keyToTick.count, link.keyToTick.max()]).toEqual([2, 40]);
});

// The link knows a key changed by the keys' count of changes, a small whole number, and reads the time of the change
// only on the frame that takes it up: a real number read every frame is a number on the heap every frame until the
// browser has optimised `frame` (found by the allocation spec's walking window, change-set 4c-2, step 7).
test("a frame with no key change never reads the time of the last change", () => {
  const { link, ready } = setUp();
  ready();
  const tick = (postUsed: number, startAt: number) =>
    link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH, BLOCK_BYTES, [0, 0, 0, 0, 0, 0, 0, 0, postUsed]), dueAt: startAt, startAt, doneAt: startAt });
  const source = { held: 1, changes: 0, at: 0, reads: 0 };
  const read: KeySource = {
    get held() {
      return source.held;
    },
    get changes() {
      return source.changes;
    },
    get changedAt() {
      source.reads += 1;
      return source.at;
    },
    word: (index) => 10 + index,
  };
  // Before any key changed: 50 frames, and the time is never read.
  for (let post = 1; post <= 50; post += 1) link.frame(read, NO_WISH);
  expect(source.reads).toBe(0);
  // A change: the frame that takes it up reads its time once, and the 50 frames after it never.
  Object.assign(source, { changes: 1, at: 1000 });
  for (let post = 51; post <= 101; post += 1) link.frame(read, NO_WISH);
  expect(source.reads).toBe(1);
  // A second change while the first is being timed is not taken up, and its time is not read.
  Object.assign(source, { changes: 2, at: 1012 });
  for (let post = 102; post <= 110; post += 1) link.frame(read, NO_WISH);
  expect(source.reads).toBe(1);
  // The first is timed by the tick of its post (51); the next frame takes the second up and reads its time once.
  tick(51, 1030);
  expect([link.keyToTick.count, link.keyToTick.max()]).toEqual([1, 30]);
  for (let post = 111; post <= 120; post += 1) link.frame(read, NO_WISH);
  expect(source.reads).toBe(2);
});

// A change that came while another was being timed is taken up by the first frame after that timing ended, with its
// own time and that frame's post: so it is timed to a tick later than the one that first ran it (here post 3 held it
// and the tick at 1030 ran it, 18 ms after it; the readout's sample says 51). The reading of PM-0002-13 is printed
// and not judged here; lane 1's status file names it.
test("a change that came while another was being timed is timed from the next frame's post, later than its own tick", () => {
  const { link, ready } = setUp();
  ready();
  const tick = (postUsed: number, startAt: number) =>
    link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH, BLOCK_BYTES, [0, 0, 0, 0, 0, 0, 0, 0, postUsed]), dueAt: startAt, startAt, doneAt: startAt });
  link.frame(keys(0, 0), NO_WISH);
  link.frame(keys(1, 1000, 1), NO_WISH); // post 2 holds the key that went down at 1000
  link.frame(keys(0, 1012, 2), NO_WISH); // post 3 holds its release at 1012, which is not taken up: the first is being timed
  tick(3, 1030); // the first: 30 ms. This tick ran the release too.
  expect([link.keyToTick.count, link.keyToTick.max()]).toEqual([1, 30]);
  link.frame(keys(0, 1012, 2), NO_WISH); // post 4 still shows the change at 1012, and takes it up as its own
  tick(3, 1040); // a tick of post 3 is not yet post 4's
  expect(link.keyToTick.count).toBe(1);
  tick(4, 1063);
  expect([link.keyToTick.count, link.keyToTick.max()]).toEqual([2, 51]);
});

// Two changes with one time stamp (a key down and up inside one millisecond of the page's clock): the second is a
// change by the count, so it is taken up and timed once the first is done. A compare of the two times saw no change.
test("a second change with the same time stamp as the first is timed too", () => {
  const { link, ready } = setUp();
  ready();
  const tick = (postUsed: number, startAt: number) =>
    link.onMessage({ type: "block", buffer: block(1, LAYOUT_HASH, BLOCK_BYTES, [0, 0, 0, 0, 0, 0, 0, 0, postUsed]), dueAt: startAt, startAt, doneAt: startAt });
  link.frame(keys(0, 0), NO_WISH);
  link.frame(keys(1, 1000, 1), NO_WISH); // post 2: the key went down at 1000
  link.frame(keys(0, 1000, 2), NO_WISH); // post 3: and up at 1000, while the first is being timed
  tick(2, 1010);
  expect([link.keyToTick.count, link.keyToTick.max()]).toEqual([1, 10]);
  link.frame(keys(0, 1000, 2), NO_WISH); // post 4 takes the second change up
  tick(4, 1050);
  expect([link.keyToTick.count, link.keyToTick.max()]).toEqual([2, 50]);
});

// The readout's gun row (the trigger): the wait after a sprint is shorter than the time between two refreshes of the
// readout, so the link hands every block's gun to its latch (`GunLatch`), in a development build.
describe("his gun for the readout", () => {
  afterEach(() => vi.unstubAllGlobals());
  const { soldiers: SOLDIERS, own: OWN } = BLOCK_LAYOUT;
  /** A block of this tick with the page's own soldier in slot 3: his row's flags beside "a soldier, alive", and its `ready` byte. */
  const armed = (tick: number, flags: number, gunUp: number): ArrayBuffer => {
    const buffer = block(tick);
    const view = new DataView(buffer);
    const row = SOLDIERS.offset + 3 * SOLDIERS.stride;
    view.setUint32(OWN.offset + OWN.fields.soldier.offset, (3 << 16) | 2, true);
    view.setUint32(row + SOLDIERS.fields.id.offset, (3 << 16) | 2, true);
    view.setUint8(row + SOLDIERS.fields.flags.offset, 3 | flags);
    view.setUint8(row + SOLDIERS.fields.ready.offset, gunUp);
    return buffer;
  };
  const SPRINTING = 8;

  test("a development build's link hands every block's gun to its latch once: a live match's blocks and a replay's", () => {
    vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
    const { link, ready } = setUp();
    ready();
    const take = (buffer: ArrayBuffer) => link.onMessage({ type: "block", buffer, dueAt: 0, startAt: 0, doneAt: 0 });
    expect(link.gun?.rows()).toEqual({ state: "none", waits: 0, lastWaitTicks: 0 });
    // He sprints (ticks 1 and 2), waits five ticks (3 to 7) and his gun is up at tick 8. Six blocks come between the
    // two reads here, as blocks come between two refreshes of the readout: the wait is counted all the same.
    take(armed(1, SPRINTING, 0));
    take(armed(2, SPRINTING, 0));
    expect(link.gun?.rows().state).toBe("sprinting");
    for (let tick = 3; tick <= 7; tick += 1) take(armed(tick, 0, 0));
    take(armed(8, 0, 1));
    expect(link.gun?.rows()).toEqual({ state: "ready", waits: 1, lastWaitTicks: 5 });
    // A replay's blocks are read too (the readout shows the soldier of the match its blocks are of), by their own
    // ticks, which start again.
    link.replay(new ArrayBuffer(100), new ArrayBuffer(50), new ArrayBuffer(25), 0);
    ready();
    take(armed(1, SPRINTING, 0));
    take(armed(2, 0, 0));
    take(armed(3, 0, 0));
    take(armed(4, 0, 1));
    expect(link.gun?.rows()).toEqual({ state: "ready", waits: 2, lastWaitTicks: 2 });
    // A block with no row of his: no gun.
    take(block(5));
    expect(link.gun?.rows().state).toBe("none");
  });

  test("a production build holds no latch", () => {
    // The tests' own run holds the production value: `false`.
    const { link, ready, deliver } = setUp();
    ready();
    deliver(1);
    expect(link.gun).toBeNull();
  });
});

describe("the gun panel's asks", () => {
  afterEach(() => vi.unstubAllGlobals());
  const NUMBERS = { fireIntervalS: 0.2, spreadRestRad: 0.05, spreadRestAdsRad: 0.02, sprintToFireDelayS: 0.5 };

  test("a development build posts the four numbers and tells each ask its own answer, in the order asked, whichever gun it was for", () => {
    vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
    const { link, sent, ready } = setUp();
    const told: string[] = [];
    // No match runs yet: said at once, and nothing is posted.
    link.tuneGun(0, NUMBERS, (refusal) => told.push(`early: ${refusal}`));
    expect([told, sent.length]).toEqual([["early: no match is running: there is no gun to tune"], 0]);
    ready();
    link.tuneGun(0, NUMBERS, (refusal) => told.push(`first: ${refusal}`));
    link.tuneGun(1, { ...NUMBERS, fireIntervalS: 0.01 }, (refusal) => told.push(`second: ${refusal}`));
    expect(sent.map(({ message }) => message)).toEqual([{ type: "tune-gun", gun: 0, ...NUMBERS }, { type: "tune-gun", gun: 1, ...NUMBERS, fireIntervalS: 0.01 }]);
    expect(told).toHaveLength(1);
    expect(link.onMessage({ type: "gun-tuned", refusal: "" })).toBe("");
    expect(link.onMessage({ type: "gun-tuned", refusal: "it keeps its own" })).toBe("");
    // An answer nobody waits for changes nothing.
    expect(link.onMessage({ type: "gun-tuned", refusal: "" })).toBe("");
    expect(told.slice(1)).toEqual(["first: ", "second: it keeps its own"]);
  });

  test("a production build posts none and knows no answer", () => {
    const { link, sent, port, ready } = setUp();
    ready();
    link.tuneGun(0, NUMBERS, () => expect.unreachable("a production build asks nothing"));
    expect(sent).toHaveLength(0);
    expect(link.onMessage({ type: "gun-tuned", refusal: "" })).toBe("the Worker sent a message the page does not know");
    expect(port.terminated).toBe(1);
  });
});

// The paced replay (change-set 4c-2, step 6b). The build writes `__SHAMBLE_DEVTOOLS__` into the code; the tests' own
// run holds it as a name (`false`, from the page's config), so a test of a development build names it for itself.
describe("the paced replay", () => {
  afterEach(() => vi.unstubAllGlobals());
  const files = () => [new ArrayBuffer(100), new ArrayBuffer(50), new ArrayBuffer(25)] as const;
  /** A block whose echo holds button 0 with `count` presses of it, built from the post `postUsed`. */
  const echoed = (tick: number, count: number, postUsed: number): ArrayBuffer => block(tick, LAYOUT_HASH, BLOCK_BYTES, [1, count, 0, 0, 0, 0, 0, 0, postUsed]);

  test("a development build asks once, with the three files given away, and only while the match runs", () => {
    vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
    const { link, sent, ready } = setUp();
    const [recording, bundle, hashes] = files();
    // Before the Worker is ready there is no match to take the place of: nothing is posted.
    link.replay(recording, bundle, hashes, 300);
    expect([sent.length, link.replayState]).toEqual([0, "none"]);
    ready();
    link.replay(recording, bundle, hashes, 300);
    expect(link.replayState).toBe("running");
    expect(sent.at(-1)?.message).toEqual({ type: "replay", recording, bundle, hashes, steps: 300 });
    expect(sent.at(-1)?.transfer).toEqual([recording, bundle, hashes]);
    // A second ask posts nothing: a replay is the Worker's last match.
    link.replay(...files(), 0);
    expect(sent).toHaveLength(1);
    // After a failure nothing is posted either (a trapped match is not built on).
    const failed = setUp();
    failed.ready();
    failed.link.onMessage({ type: "error", message: "the simulation stopped: planted" });
    failed.link.replay(...files(), 0);
    expect([failed.sent.length, failed.link.replayState]).toEqual([0, "none"]);
  });

  test("while a recording is replayed its blocks are drawn, and the page's own press tally and post checks rest", () => {
    vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
    const { link, clock, ready } = setUp();
    ready();
    const take = (buffer: ArrayBuffer) => link.onMessage({ type: "block", buffer, dueAt: clock.now, startAt: clock.now, doneAt: clock.now });
    // The live match: the page posted 40 times with nothing held, and the server ran post 40.
    for (let post = 0; post < 40; post += 1) link.frame(NO_KEYS, NO_WISH);
    take(block(900, LAYOUT_HASH, BLOCK_BYTES, [0, 0, 0, 0, 0, 0, 0, 0, 40]));
    const before = { presses: link.echo.presses, releases: link.echo.releases, held: link.echo.heldWithoutPress, older: link.olderPosts, wrong: link.wrongKeys, timed: link.keyToTick.count };
    link.replay(...files(), 0);
    // The Worker's second start, then the recording's blocks: tick 1 again, the recording's own posts 1, 2, 3 (older
    // than the page's 40, and with a key held that the page's posts 1 to 3 never held), and its own press counts.
    ready();
    link.frame(keys(0, 5000, 1), NO_WISH);
    for (let tick = 1; tick <= 3; tick += 1) expect(take(echoed(tick, 200 + tick, tick))).toBe("");
    // The picture reads them: the newest block, its tick, its echo's held keys, the post it names.
    expect([link.tick, link.blocks, link.echoHeld, link.postUsed]).toEqual([3, 4, 1, 3]);
    expect(link.newestView?.getUint32(BLOCK_LAYOUT.header.fields.tick.offset, true)).toBe(3);
    // The page's own counts stand where the live match left them: no press tallied, no post judged, no key timed.
    expect({ presses: link.echo.presses, releases: link.echo.releases, held: link.echo.heldWithoutPress, older: link.olderPosts, wrong: link.wrongKeys, timed: link.keyToTick.count }).toEqual(before);
    // The verdict is kept for the readout, and it ends nothing.
    expect(link.onMessage({ type: "replay-done", steps: 3, firstDifference: null, ignoredPosts: 1 })).toBe("");
    expect(link.replayState).toEqual({ steps: 3, firstDifference: null, ignoredPosts: 1 });
    expect(link.failure).toBe("");
  });

  test("a production build asks for none and knows no verdict", () => {
    // The tests' own run holds the production value: `false`.
    const { link, sent, port, ready } = setUp();
    ready();
    link.replay(...files(), 0);
    expect([sent.length, link.replayState]).toEqual([0, "none"]);
    // A verdict from the Worker is a message this build does not know: the two sides are from different builds.
    expect(link.onMessage({ type: "replay-done", steps: 3, firstDifference: null, ignoredPosts: 0 })).toBe("the Worker sent a message the page does not know");
    expect([port.terminated, link.replayState]).toEqual([1, "none"]);
  });
});
