import { expect, test } from "vitest";
import { AmmoHud, BAR_ABOVE_PX, BAR_BOTTOM_PX, BAR_SIDE_PX, type PartLike } from "./ammo.ts";

const SMG = { id: "smg", magazine: 36, reload_time_s: 1.9, active_reload_window_start_pct: 40, active_reload_window_width_pct: 20 };
const RIFLE = { id: "rifle", magazine: 1, reload_time_s: 3.5, active_reload_window_start_pct: 50, active_reload_window_width_pct: 10 };

/** Stand-ins for the page's seven elements that count every write. */
function page() {
  const writes: string[] = [];
  const part = (name: string): PartLike & { readonly on: Set<string> } => {
    const on = new Set<string>();
    const counted = <T extends object>(target: T, at: string): T =>
      new Proxy(target, { set: (kept, key, value) => (writes.push(`${at}${String(key)} ${value}`), Reflect.set(kept, key, value)) });
    const classList = { toggle: (word: string, set: boolean) => (writes.push(`${name}.${word} ${set}`), set ? on.add(word) : on.delete(word)) };
    return counted({ textContent: "", hidden: false, style: counted({ transform: "", left: "", width: "" }, `${name}.style.`), classList, on }, `${name}.`);
  };
  const parts = { counter: part("counter"), gun: part("gun"), rounds: part("rounds"), magazine: part("magazine"), bar: part("bar"), band: part("band"), fill: part("fill") };
  const hud = new AmmoHud(parts);
  /** One frame with the cursor at 400, 300 of a window of 1280 x 720, unless it says otherwise. */
  const frame = (rounds: number, rest: number, { tried = false, present = true, x = 400, y = 300 } = {}): void =>
    hud.show(rounds, rest, tried, present, x, y, 1280, 720);
  return { parts, hud, writes, frame };
}

test("nothing shows before his gun is read or without a soldier; then the counter, and the bar only while a reload is under way", () => {
  const { parts, hud, frame } = page();
  const hidden = (): unknown[] => [parts.counter.hidden, parts.bar.hidden];
  frame(36, 0);
  expect(hidden()).toEqual([true, true]);
  hud.arm(SMG);
  frame(0, 3_000, { present: false });
  expect(hidden()).toEqual([true, true]);
  frame(36, 0);
  expect([...hidden(), parts.rounds.textContent, parts.magazine.textContent]).toEqual([false, true, "36", " / 36"]);
  frame(0, 5_700);
  expect([...hidden(), parts.rounds.textContent]).toEqual([false, false, "0"]);
  frame(36, 0);
  expect(hidden()).toEqual([false, true]);
});

test("the band stands where the table puts it, the bar fills as the reload runs, and a used try darkens the band", () => {
  const { parts, hud, frame } = page();
  hud.arm(SMG);
  expect([parts.band.style.left, parts.band.style.width]).toEqual(["40%", "20%"]);
  frame(0, 5_700);
  expect(parts.fill.style.width).toBe("0%");
  // 2,280 units in is the band's start, 3,420 its end: 40 and 60 of a hundred, as the simulation judges it.
  frame(0, 5_700 - 2_280);
  expect(Number.parseFloat(parts.fill.style.width)).toBeCloseTo(40, 9);
  frame(0, 5_700 - 3_420, { tried: true });
  expect(Number.parseFloat(parts.fill.style.width)).toBeCloseTo(60, 9);
  expect(parts.band.on.has("tried")).toBe(true);
  // The next reload has its try again.
  frame(36, 0);
  frame(12, 5_700);
  expect(parts.band.on.has("tried")).toBe(false);
});

test("a swap brings the other gun's name, magazine and band, and the bar is worked out anew; with no gun nothing shows", () => {
  const { parts, hud, frame } = page();
  const shown = (): unknown[] => [parts.gun.textContent, parts.rounds.textContent, parts.magazine.textContent, parts.band.style.left, parts.band.style.width, parts.fill.style.width];
  hud.arm(SMG);
  frame(0, 3_800);
  expect(shown()).toEqual(["smg", "0", " / 36", "40%", "20%", `${100 - (100 * 3_800) / 5_700}%`]);
  // The same rounds and the same rest on the other gun: another share of the bar.
  hud.arm(RIFLE);
  frame(0, 3_800);
  expect(shown()).toEqual(["rifle", "0", " / 1", "50%", "10%", `${100 - (100 * 3_800) / 10_500}%`]);
  hud.arm(null);
  frame(0, 3_800);
  expect([parts.counter.hidden, parts.bar.hidden]).toEqual([true, true]);
  hud.arm(SMG);
  frame(36, 0);
  expect([parts.counter.hidden, parts.bar.hidden, ...shown().slice(0, 3)]).toEqual([false, true, "smg", "36", " / 36"]);
});

test("the bar follows the cursor in whole pixels, is never cut off by the window's edge, and stands above the cursor at its bottom", () => {
  const { parts, hud, frame } = page();
  hud.arm(SMG);
  const at = (x: number, y: number): string => (frame(0, 3_000, { x, y }), parts.bar.style.transform);
  expect(at(400.4, 299.6)).toBe("translate(400px, 300px)");
  expect(at(0, 0)).toBe(`translate(${BAR_SIDE_PX}px, 0px)`);
  expect(at(1280, 720)).toBe(`translate(${1280 - BAR_SIDE_PX}px, ${720 - BAR_ABOVE_PX}px)`);
  // The last place below the cursor, and the first above it.
  const last = 720 - BAR_BOTTOM_PX;
  expect([at(400, last), at(400, last + 1)]).toEqual([`translate(400px, ${last}px)`, `translate(400px, ${last + 1 - BAR_ABOVE_PX}px)`]);
});

test("a frame in which nothing changed touches nothing, and a cursor that moves while no reload runs moves no bar", () => {
  const { hud, writes, frame } = page();
  hud.arm(SMG);
  frame(20, 0);
  writes.length = 0;
  frame(20, 0);
  frame(20, 0, { x: 700, y: 90 });
  expect(writes).toEqual([]);
  frame(20, 5_000);
  writes.length = 0;
  frame(20, 5_000);
  expect(writes).toEqual([]);
  frame(20, 4_900);
  expect(writes).toHaveLength(1);
});
