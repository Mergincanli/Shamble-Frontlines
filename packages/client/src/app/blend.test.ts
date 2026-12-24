import { expect, test } from "vitest";
import { Blend, FALL_PER_MS, LATE_WINDOW } from "./blend.ts";

const TICK_HZ = 30;
const P = 1000 / TICK_HZ;
/** A soldier at his walk speed, 6.3 m/s, moves this far in a tick. */
const PER_TICK = (6.3 * P) / 1000;

/** The three newest blocks that arrived, the oldest first: their ticks and when those were due, as the link holds them. */
class Held {
  readonly ticks: number[] = [];
  readonly dues = new Float64Array(3);
  arrive(tick: number, dueMs: number): void {
    if (this.ticks.length === 3) {
      this.ticks.shift();
      this.dues.copyWithin(0, 1);
    }
    this.dues[this.ticks.length] = dueMs;
    this.ticks.push(tick);
  }
}

/** Where a mover that stands at `tick * PER_TICK` in each block is drawn by the blend's pick. */
function drawn(blend: Blend, held: Held): number {
  const from = (held.ticks[blend.older] ?? 0) * PER_TICK;
  const to = (held.ticks[blend.newer] ?? 0) * PER_TICK;
  return from + (to - from) * blend.share;
}

/** xorshift32: a fixed stream. */
function stream(seed: number): () => number {
  let state = seed;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x1_0000_0000;
  };
}

/** A normal draw: mean 0, deviation 1. */
function normal(random: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
}

/**
 * How late a block arrives after its tick was due. An assumption, named: a log-normal through the two numbers of
 * Mustafa's one Brave run of 25 November 2026 (the Worker's lateness: median 1.967 ms, 99th percentile 14.067 ms;
 * docs/reports/2026-11-25-cs3b-browser-check.md), plus 0.1 to 0.6 ms for the copy and the delivery, which that
 * report does not give.
 */
function lateness(random: () => number): number {
  const sigma = Math.log(14.067 / 1.967) / 2.3263;
  return 1.967 * Math.exp(sigma * normal(random)) + 0.1 + 0.5 * random();
}

/** std / mean of the steps. */
function spread(steps: readonly number[]): number {
  const mean = steps.reduce((sum, step) => sum + step, 0) / steps.length;
  const variance = steps.reduce((sum, step) => sum + (step - mean) ** 2, 0) / steps.length;
  return Math.sqrt(variance) / mean;
}

/**
 * Ten minutes of ticks drawn at `hz` frames a second: the drawn step per frame of a mover at 6.3 m/s. `pick` is the
 * rule under test; it is handed the frame's time and the blocks that have arrived by then. For the frame cap's table:
 * `jitterMs`, how unevenly the page's frames come, and `cap`, which says at a frame's time whether it is drawn.
 */
function smoothness(hz: number, pick: (nowMs: number, held: Held, late: readonly number[]) => number, jitterMs = 0, cap = (_nowMs: number): boolean => true): { spread: number; holds: number; drawnHz: number } {
  const random = stream(0x2545_f491);
  const uneven = stream(0x9e37_79b9);
  const ticks = 18_000;
  const held = new Held();
  const late: number[] = [];
  const steps: number[] = [];
  let next = 1;
  // A block never overtakes the one before it: a late tick delays the ticks behind it.
  let arriveAt = P + lateness(random);
  let last = Number.NaN;
  let holds = 0;
  for (let frame = 0; ; frame += 1) {
    const nowMs = (frame * 1000) / hz + (jitterMs === 0 ? 0 : jitterMs * normal(uneven));
    while (next <= ticks && arriveAt <= nowMs) {
      held.arrive(next, next * P);
      late.push(arriveAt - next * P);
      next += 1;
      arriveAt = Math.max(next * P + lateness(random), arriveAt + 0.05);
    }
    if (next > ticks) break;
    if (held.ticks.length === 0 || !cap(nowMs)) continue;
    const at = pick(nowMs, held, late);
    // After the first hundred ticks: the start (one block, then two) is not what is measured.
    if (next > 100 && !Number.isNaN(last)) {
      steps.push(at - last);
      if (at === last) holds += 1;
    }
    last = at;
  }
  return { spread: spread(steps), holds, drawnHz: (steps.length * TICK_HZ) / (ticks - 100) };
}

test(
  "a mover is drawn evenly at 60, 120, 144 and 180 frames a second with three blocks held",
  () => {
    // Netcode-architect's B1 (ADR 0002's mark PM-0002-26, its smoothness clause, for the blend alone): the drawn
    // step per frame of a soldier walking at 6.3 m/s varies by at most 5 % (std over mean). Every pick keeps the
    // share within 0 and 1 and the allowance within half a tick, never draws ahead of the newest block held and
    // never steps back: each is judged on every frame, as the worst value over the run (one comparison a frame is
    // cheap; one `expect` a frame, a million in all, ran past the runner's time for a test).
    // 180 is his own screen's rate (his Brave check of the scene, 29 November: 180.0 frames a second).
    for (const hz of [60, 120, 144, 180]) {
      const blend = new Blend(TICK_HZ);
      let told = 0;
      let before = 0;
      const worst = { shareLow: 1, shareHigh: 0, allowance: 0, ahead: Number.NEGATIVE_INFINITY, back: Number.POSITIVE_INFINITY, frames: 0 };
      const { spread: found, holds } = smoothness(hz, (nowMs, held, late) => {
        for (; told < late.length; told += 1) blend.arrived(late[told] ?? 0);
        blend.pick(nowMs, held.dues, 0, held.ticks.length);
        const at = drawn(blend, held);
        worst.shareLow = Math.min(worst.shareLow, blend.share);
        worst.shareHigh = Math.max(worst.shareHigh, blend.share);
        worst.allowance = Math.max(worst.allowance, blend.allowanceMs);
        worst.ahead = Math.max(worst.ahead, at - (held.ticks.at(-1) ?? 0) * PER_TICK);
        worst.back = Math.min(worst.back, at - before);
        worst.frames += 1;
        before = at;
        return at;
      });
      console.log(`the blend at ${hz} Hz: std/mean of the drawn step ${(100 * found).toFixed(2)} %, ${holds} frames held`);
      // Ten minutes of frames were judged, less the start.
      expect(worst.frames).toBeGreaterThan(590 * hz);
      expect(worst.shareLow).toBeGreaterThanOrEqual(0);
      expect(worst.shareHigh).toBeLessThanOrEqual(1);
      expect(worst.allowance).toBeLessThanOrEqual(P / 2);
      expect(worst.ahead, "never ahead of the newest block held").toBeLessThanOrEqual(0);
      expect(worst.back, "never back").toBeGreaterThanOrEqual(0);
      expect(found, `${hz} Hz`).toBeLessThanOrEqual(0.05);
    }
  },
  60_000,
);

test(
  "the frame cap's table: how evenly a mover is drawn with no cap and under two rules of a 60 cap",
  () => {
    // A reading for Mustafa's pick (OQ-0003-10; the mark PM-0003-42 stays open: this is no display, and no battery).
    // The mark asks no number of the evenness, so none is held here; what is held is that each cap draws the frames
    // its rule gives. The page times a frame as its callback runs: 0.2 ms of unevenness there is an assumption.
    // The mark's share is of a cell's own step, 105 mm at 60 frames a second and 35 at 180: the millimetres beside it compare.
    const jitterMs = 0.2;
    const [period, early] = [1000 / 60, 1];
    /** Draws once a 60th of a second has passed since the last drawn frame: every third frame of a 144 Hz screen. */
    const since = (): ((nowMs: number) => boolean) => {
      let last = Number.NEGATIVE_INFINITY;
      return (nowMs) => {
        if (nowMs - last < period - early) return false;
        last = nowMs;
        return true;
      };
    };
    /** Draws the first frame of each 60th of a second: 60 on every screen, at uneven distances on 144 Hz. */
    const counted = (): ((nowMs: number) => boolean) => {
      let due = 0;
      return (nowMs) => {
        if (nowMs < due - early) return false;
        due += period;
        return true;
      };
    };
    const always = () => (): boolean => true;
    for (const [name, rule, rates] of [["no cap", always, [60, 120, 144, 180]], ["60, since the last", since, [60, 60, 48, 60]], ["60, counted", counted, [60, 60, 60, 60]]] as const) {
      const row = [60, 120, 144, 180].map((hz, at) => {
        const blend = new Blend(TICK_HZ);
        let told = 0;
        const pick = (nowMs: number, held: Held, late: readonly number[]): number => {
          for (; told < late.length; told += 1) blend.arrived(late[told] ?? 0);
          blend.pick(nowMs, held.dues, 0, held.ticks.length);
          return drawn(blend, held);
        };
        const { spread: found, drawnHz } = smoothness(hz, pick, jitterMs, rule());
        expect(Math.abs(drawnHz - (rates[at] ?? 0)), `${name} at ${hz} Hz draws ${drawnHz}`).toBeLessThan(0.5);
        return `${hz} Hz ${drawnHz.toFixed(0)} a second ${(100 * found).toFixed(1)} % ${((found * PER_TICK * TICK_HZ * 1000) / drawnHz).toFixed(1)} mm`;
      });
      console.log(`the frame cap, ${name}: ${row.join(" · ")}`);
    }
  },
  60_000,
);

test("the smoothness test can fail: weaker rules are uneven at 144 frames a second", () => {
  // The mark's own bites and netcode-architect's two-block forms, each over the same arrivals. The newest block
  // drawn with no blending steps once a tick and stands still in between.
  const unblended = smoothness(144, (_, held) => (held.ticks.at(-1) ?? 0) * PER_TICK);
  expect(unblended.spread).toBeGreaterThan(1);
  // Two blocks held, the share paced from the newest block's arrival: it moves with every difference in lateness.
  let arrivals = 0;
  let arrivedAt = 0;
  const fromArrival = smoothness(144, (nowMs, held, late) => {
    if (late.length !== arrivals) {
      arrivals = late.length;
      arrivedAt = nowMs;
    }
    const [older, newer] = [held.ticks.at(-2) ?? held.ticks.at(-1) ?? 0, held.ticks.at(-1) ?? 0];
    const share = Math.min(1, (nowMs - arrivedAt) / P);
    return (older + (newer - older) * share) * PER_TICK;
  });
  expect(fromArrival.spread).toBeGreaterThan(0.05);
  // The same rule as the blend's, with only the two newest blocks held: the block the render time lies before is
  // gone whenever the newest came early.
  const blend = new Blend(TICK_HZ);
  let told = 0;
  const twoHeld = smoothness(144, (nowMs, held, late) => {
    for (; told < late.length; told += 1) blend.arrived(late[told] ?? 0);
    const two = new Held();
    held.ticks.slice(-2).forEach((tick) => two.arrive(tick, tick * P));
    blend.pick(nowMs, two.dues, 0, two.ticks.length);
    return drawn(blend, two);
  });
  expect(twoHeld.spread).toBeGreaterThan(0.05);
  console.log(
    `weaker rules at 144 Hz, std/mean: unblended ${(100 * unblended.spread).toFixed(0)} %, from the arrival ${(100 * fromArrival.spread).toFixed(1)} %, two held ${(100 * twoHeld.spread).toFixed(1)} %`,
  );
});

/** Frames at 144 a second from `fromMs` to `toMs`: where the mover is drawn in each, the blocks arriving on the way. */
function frames(blend: Blend, held: Held, fromMs: number, toMs: number, arrivals: { tick: number; dueMs: number; atMs: number }[]): number[] {
  const at: number[] = [];
  for (let nowMs = fromMs; nowMs <= toMs; nowMs += 1000 / 144) {
    while (arrivals[0] !== undefined && arrivals[0].atMs <= nowMs) {
      const arrival = arrivals.shift();
      if (arrival === undefined) break;
      held.arrive(arrival.tick, arrival.dueMs);
      blend.arrived(arrival.atMs - arrival.dueMs);
    }
    blend.pick(nowMs, held.dues, 0, held.ticks.length);
    at.push(drawn(blend, held));
  }
  return at;
}

/** A hundred ticks that arrive `late` ms after they are due, drawn up to one period after the last arrived. */
function settled(late: number): { blend: Blend; held: Held; endMs: number } {
  const [blend, held] = [new Blend(TICK_HZ), new Held()];
  const arrivals = Array.from({ length: 100 }, (_, at) => ({ tick: at + 1, dueMs: (at + 1) * P, atMs: (at + 1) * P + late }));
  const endMs = 100 * P + late + P;
  frames(blend, held, 0, endMs, arrivals);
  return { blend, held, endMs };
}

test("after a pause the picture stays on the last tick and then blends one tick, never back", () => {
  // Netcode-architect's B2, its pause and its dropped gap: the due times of ticks 100 and 101 lie the hidden time
  // apart (the pacer's rebase), 60 seconds, 6 minutes, or the 9 ticks of a dropped gap.
  const motion = (PER_TICK * (1000 / 144)) / P;
  for (const gapMs of [60_000, 360_000, 9 * P]) {
    const { blend, held, endMs } = settled(2);
    // The frame before the pause drew tick 100 whole: nothing newer was held.
    blend.pick(endMs, held.dues, 0, held.ticks.length);
    expect(drawn(blend, held)).toBe(100 * PER_TICK);
    const dueMs = 100 * P + gapMs + P;
    const after = frames(blend, held, dueMs - 3 * P, dueMs + 3 * P, [{ tick: 101, dueMs, atMs: dueMs + 2 }]);
    let last = 100 * PER_TICK;
    after.forEach((at, frame) => {
      const nowMs = dueMs - 3 * P + (frame * 1000) / 144;
      // Never back, and never a slide across the hidden time: no frame moves more than its own motion.
      expect(at, `gap ${gapMs}, frame ${frame}`).toBeGreaterThanOrEqual(last);
      expect(at - last).toBeLessThanOrEqual(motion * 1.001 + 1e-12);
      // Tick 100 exactly until the render time is one period before tick 101's due time.
      if (nowMs - P - blend.allowanceMs <= dueMs - P) expect(at).toBe(100 * PER_TICK);
      last = at;
    });
    // And one period after that it stands on tick 101.
    expect(after.at(-1)).toBe(101 * PER_TICK);
  }
});

test("a block later than the allowance holds the picture and then goes on from where it stood", () => {
  // Netcode-architect's B2, its late block: blocks came 2 ms late, then one comes 9 ms late. The page holds the
  // newest block while it waits; when the late one arrives the allowance rises to 9 ms at once, which puts the
  // render time exactly on the block it was holding: no jump, forward or back.
  const { blend, held, endMs } = settled(2);
  expect(blend.allowanceMs).toBe(2);
  const motion = (PER_TICK * (1000 / 144)) / P;
  const arrivals = [
    { tick: 101, dueMs: 101 * P, atMs: 101 * P + 9 },
    ...Array.from({ length: 6 }, (_, at) => ({ tick: 102 + at, dueMs: (102 + at) * P, atMs: (102 + at) * P + 2 })),
  ];
  let last = 100 * PER_TICK;
  let held100 = 0;
  for (const at of frames(blend, held, endMs, 107 * P, arrivals)) {
    expect(at).toBeGreaterThanOrEqual(last);
    expect(at - last).toBeLessThanOrEqual(motion * 1.001 + 1e-12);
    if (at === 100 * PER_TICK) held100 += 1;
    last = at;
  }
  expect(blend.allowanceMs).toBeGreaterThan(8.9);
  // It stood on tick 100 for about the 7 ms the block was later than the allowance: one frame at 144 a second.
  expect(held100).toBeGreaterThanOrEqual(1);
  expect(last).toBeGreaterThan(105 * PER_TICK);
  // A block later than half a tick: the allowance stops at half a tick, and the picture catches the rest up in one
  // step, forward only.
  const late = settled(2);
  const much = [{ tick: 101, dueMs: 101 * P, atMs: 101 * P + 24 }];
  const caught = frames(late.blend, late.held, late.endMs, 103 * P, much);
  // Half a tick, to the whole nanosecond below it.
  expect(late.blend.allowanceMs).toBeLessThanOrEqual(P / 2);
  expect(late.blend.allowanceMs).toBeCloseTo(P / 2, 5);
  const steps = caught.map((at, frame) => at - (caught[frame - 1] ?? 100 * PER_TICK));
  expect(Math.min(...steps)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...steps)).toBeLessThanOrEqual(((24 - P / 2) / P) * PER_TICK + motion * 1.001 + 1e-12);
});

test("the allowance rises at once and falls slowly, within nothing and half a tick", () => {
  // Netcode-architect's B2, the allowance falling: an outlier of 14 ms leaves the window of the last 64 blocks, and
  // the allowance follows the window's largest down by 1 ms a second, never at once.
  const blend = new Blend(TICK_HZ);
  expect([blend.periodMs, blend.allowanceMs, LATE_WINDOW]).toEqual([P, 0, 64]);
  blend.arrived(2);
  blend.arrived(14);
  expect(blend.allowanceMs).toBe(14);
  // A lateness that is no number, or negative, counts as none.
  blend.arrived(Number.NaN);
  blend.arrived(-5);
  expect(blend.allowanceMs).toBe(14);
  const held = new Held();
  held.arrive(1, 0);
  blend.pick(1_000, held.dues, 0, 1);
  // 64 blocks at 2 ms push the outlier out of the window; the allowance has not moved yet.
  for (let more = 0; more < LATE_WINDOW; more += 1) blend.arrived(2);
  expect(blend.allowanceMs).toBe(14);
  // Frame by frame it falls by the time that passed, 1 ms a second: after 3 seconds it is at 11.
  let last = 14;
  for (let frame = 1; frame <= 432; frame += 1) {
    blend.pick(1_000 + (frame * 1000) / 144, held.dues, 0, 1);
    // To the whole nanosecond the allowance is kept in.
    expect(last - blend.allowanceMs).toBeCloseTo(FALL_PER_MS * (1000 / 144), 5);
    last = blend.allowanceMs;
  }
  expect(last).toBeCloseTo(11, 3);
  // It stops at the window's largest, and a pick that comes late (a hidden tab) cannot take it below.
  blend.pick(1_000_000, held.dues, 0, 1);
  expect(blend.allowanceMs).toBe(2);
  // More than half a tick is held to half a tick (to the whole nanosecond below it).
  blend.arrived(40);
  expect(blend.allowanceMs).toBeLessThanOrEqual(P / 2);
  expect(blend.allowanceMs).toBeCloseTo(P / 2, 5);
  // With no block held there is nothing to draw.
  blend.pick(2_000_000, held.dues, 0, 0);
  expect([blend.older, blend.newer, blend.share]).toEqual([-1, -1, 0]);
});

test("the held blocks' due times are read as a ring from its first place", () => {
  // The link keeps the due times in a ring of three and never moves them: the same three blocks give the same
  // pick wherever the ring starts.
  const dues = [100, 100 + P, 100 + 2 * P];
  const picks = [0, 1, 2].map((first) => {
    const ring = new Float64Array(3);
    dues.forEach((due, at) => (ring[(first + at) % 3] = due));
    const blend = new Blend(TICK_HZ);
    blend.pick(100 + 2 * P + P / 4, ring, first, 3);
    return [blend.older, blend.newer, blend.share];
  });
  // A quarter of a tick after the newest was due, the render time lies a quarter of the way from the middle block
  // to the newest.
  expect(picks[0]?.slice(0, 2)).toEqual([1, 2]);
  expect(picks[0]?.[2]).toBeCloseTo(0.25, 9);
  expect(picks[1]).toEqual(picks[0]);
  expect(picks[2]).toEqual(picks[0]);
  // Two held in a ring of three that starts at its last place.
  const two = new Float64Array([100 + P, 0, 100]);
  const blend = new Blend(TICK_HZ);
  blend.pick(100 + P + P / 2, two, 2, 2);
  expect([blend.older, blend.newer]).toEqual([0, 1]);
  expect(blend.share).toBeCloseTo(0.5, 9);
});
