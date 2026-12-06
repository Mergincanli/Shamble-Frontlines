// The hand-over between the level tool's page and its play tab (L2; the advisor agent's condition 4 on the plan), run
// in Node on fakes of the two windows and pages (open.ts and take.ts take them as parameters: no DOM library). Each
// refusal sits beside the accepted case it differs from. And the door the play tab reaches the game's start through:
// exactly its two names, with the start's own size rule (security-auditor's watch items on step 1).
import { readFileSync } from "node:fs";
import type * as Start from "@shamble/client/start";
import { describe, expect, test, vi } from "vitest";
import { contentInHand } from "../../../client/src/app/content.ts";
import { endPlay } from "./end.ts";
import { type HandOver, openPlay, PLAY_BLOCKED, PLAY_CLOSED, PLAY_KIND, PLAYING, READY_KIND, type ToolWindow } from "./open.ts";
import { type Door, NO_OPENER, NOT_A_LEVEL, type PlayPage, type PlayWindow, takeBundle, WAITING } from "./take.ts";

const ORIGIN = "http://127.0.0.1:4173";
const TOOL = `${ORIGIN}/editor.html`;

/** Listeners as a window holds them, and a message handed to each, as the browser does. */
function listenersOf() {
  const listeners = new Set<(event: HandOver) => void>();
  const deliver = (event: HandOver): void => {
    for (const listener of [...listeners]) listener(event);
  };
  return { listeners, deliver };
}

/** The tool's side: its window (what it opened, its frames), the tab it opens, and its page. */
function toolSide(blocked = false, href = TOOL) {
  const { listeners, deliver } = listenersOf();
  const opened: string[][] = [];
  const frames: (() => void)[] = [];
  // The tab's post is a real structured clone with the transfer, so the transfer's effect on both buffers is seen.
  const received: unknown[] = [];
  const tab = { closed: false, postMessage: (message: unknown, options: { targetOrigin: string; transfer: Transferable[] }) => void received.push({ message: structuredClone(message, { transfer: options.transfer }), options }) };
  const win: ToolWindow = {
    location: { origin: ORIGIN, href },
    open: (...args: string[]) => {
      opened.push(args);
      return blocked ? null : tab;
    },
    addEventListener: (_type, listener) => void listeners.add(listener),
    removeEventListener: (_type, listener) => void listeners.delete(listener),
    requestAnimationFrame: (callback) => frames.push(callback),
  };
  const said: string[] = [];
  const enabled: boolean[] = [];
  const page = { say: (text: string) => void said.push(text), enable: (on: boolean) => void enabled.push(on) };
  const frame = (): void => {
    for (const callback of frames.splice(0)) callback();
  };
  return { win, tab, page, listeners, deliver, opened, frames, frame, received, said, enabled };
}

describe("the tool's half: openPlay", () => {
  test("opens its page's play tab at once, with no window features; answers that tab's ready once, with a transferred copy; is back when the tab closes", () => {
    const tool = toolSide();
    const bundle = new Uint8Array([1, 2, 3]).buffer;
    openPlay(tool.win, bundle, tool.page);
    // Before anything waits, in the click itself: the address alone, the button off.
    expect(tool.opened).toEqual([[`${TOOL}#play`]]);
    expect([tool.said, tool.enabled]).toEqual([[PLAYING], [false]]);
    tool.deliver({ source: tool.tab, origin: ORIGIN, data: { kind: READY_KIND } });
    expect(tool.received).toHaveLength(1);
    const [sent] = tool.received as [{ message: { kind: string; bundle: ArrayBuffer }; options: { targetOrigin: string; transfer: ArrayBuffer[] } }];
    expect(Object.keys(sent.message)).toEqual(["kind", "bundle"]);
    expect(sent.message.kind).toBe(PLAY_KIND);
    expect([...new Uint8Array(sent.message.bundle)]).toEqual([1, 2, 3]);
    expect(sent.options.targetOrigin).toBe(ORIGIN);
    // The copy was transferred (it is empty here now); the tool's own bytes are whole, for the next play.
    expect(sent.options.transfer).toHaveLength(1);
    expect(sent.options.transfer[0]).not.toBe(bundle);
    expect(sent.options.transfer[0]?.byteLength).toBe(0);
    expect([...new Uint8Array(bundle)]).toEqual([1, 2, 3]);
    // Once: the listener is gone, and a second ready is not answered.
    expect(tool.listeners.size).toBe(0);
    tool.deliver({ source: tool.tab, origin: ORIGIN, data: { kind: READY_KIND } });
    expect(tool.received).toHaveLength(1);
    // Each frame looks again while the tab is open; once it is closed, the tool is back and asks for no more frames.
    tool.frame();
    tool.frame();
    expect(tool.enabled).toEqual([false]);
    tool.tab.closed = true;
    tool.frame();
    expect([tool.said, tool.enabled, tool.frames.length]).toEqual([[PLAYING, PLAY_CLOSED], [false, true], 0]);
  });

  test("a ready from another window, from another origin, or not a ready by its own kind is passed over, and the tab's ready is still taken (4a)", () => {
    const tool = toolSide();
    openPlay(tool.win, new Uint8Array([5]).buffer, tool.page);
    const others: HandOver[] = [
      { source: {}, origin: ORIGIN, data: { kind: READY_KIND } },
      { source: null, origin: ORIGIN, data: { kind: READY_KIND } },
      { source: tool.tab, origin: "http://127.0.0.1:5173", data: { kind: READY_KIND } },
      { source: tool.tab, origin: "null", data: { kind: READY_KIND } },
      { source: tool.tab, origin: ORIGIN, data: { kind: PLAY_KIND } },
      { source: tool.tab, origin: ORIGIN, data: Object.create({ kind: READY_KIND }) as unknown },
      { source: tool.tab, origin: ORIGIN, data: Object.defineProperty({}, "kind", { get: () => READY_KIND, enumerable: true }) },
      { source: tool.tab, origin: ORIGIN, data: READY_KIND },
      { source: tool.tab, origin: ORIGIN, data: null },
    ];
    for (const event of others) tool.deliver(event);
    expect([tool.received.length, tool.listeners.size]).toEqual([0, 1]);
    tool.deliver({ source: tool.tab, origin: ORIGIN, data: { kind: READY_KIND } });
    expect([tool.received.length, tool.listeners.size]).toEqual([1, 0]);
  });

  test("a refused tab is said in fixed words and the button stays on (4c); the address is the page's own, its query kept, its fragment play", () => {
    for (const [href, address] of [
      [TOOL, `${TOOL}#play`],
      [`${TOOL}?webgl#tool`, `${TOOL}?webgl#play`],
      [`${ORIGIN}/levels/editor.html#play`, `${ORIGIN}/levels/editor.html#play`],
    ] as const) {
      const tool = toolSide(true, href);
      openPlay(tool.win, new Uint8Array([5]).buffer, tool.page);
      expect(tool.opened, href).toEqual([[address]]);
      expect([tool.said, tool.enabled, tool.listeners.size, tool.frames.length], href).toEqual([[PLAY_BLOCKED], [], 0, 0]);
    }
  });

  test("a tab closed by hand before it says ready brings the tool back, and nothing is posted to it", () => {
    const tool = toolSide();
    openPlay(tool.win, new Uint8Array([5]).buffer, tool.page);
    tool.tab.closed = true;
    tool.frame();
    tool.deliver({ source: tool.tab, origin: ORIGIN, data: { kind: READY_KIND } });
    expect([tool.received.length, tool.listeners.size, tool.enabled, tool.said]).toEqual([0, 0, [false, true], [PLAYING, PLAY_CLOSED]]);
  });

  test("endPlay closes the play tab's own window, which ends the match with it", () => {
    const close = vi.fn();
    endPlay({ close });
    expect(close).toHaveBeenCalledTimes(1);
  });
});

/** The play tab's side: its window and opener, its page and the start, with every step written down in order. */
function playSide(withOpener = true) {
  const { listeners, deliver } = listenersOf();
  const posted: [unknown, string][] = [];
  const opener = { postMessage: (message: unknown, targetOrigin: string) => void posted.push([message, targetOrigin]) };
  const win: PlayWindow = {
    location: { origin: ORIGIN },
    opener: withOpener ? opener : null,
    addEventListener: (_type, listener) => void listeners.add(listener),
    removeEventListener: (_type, listener) => void listeners.delete(listener),
  };
  const steps: string[] = [];
  const held = (): string => (win.opener === null ? "opener let go" : "opener held");
  const sources: Parameters<Door["startGame"]>[0][] = [];
  // The start's own size rule (the very function start.ts hands on, watched), and a start that writes down what it got.
  const sizeRule = vi.fn(contentInHand);
  const start: Door = {
    contentInHand: sizeRule,
    startGame: (source) => {
      steps.push(`start, ${held()}`);
      sources.push(source);
      return Promise.resolve();
    },
  };
  const page: PlayPage = { say: (text) => void steps.push(`say: ${text}`), canvas: () => void steps.push(`canvas, ${held()}`) };
  const take = (): void => takeBundle(win, start, page);
  return { win, opener, posted, listeners, deliver, steps, sources, sizeRule, take };
}

describe("the play tab's half: takeBundle", () => {
  test("says ready to its opener alone; the opener's level lets the opener go, makes the canvas and starts the game on the very bytes", async () => {
    const tab = playSide();
    tab.take();
    expect(tab.posted).toEqual([[{ kind: READY_KIND }, ORIGIN]]);
    expect(tab.steps).toEqual([`say: ${WAITING}`]);
    const bundle = new Uint8Array([7, 8, 9]).buffer;
    tab.deliver({ source: tab.opener, origin: ORIGIN, data: { kind: PLAY_KIND, bundle } });
    expect(tab.steps).toEqual([`say: ${WAITING}`, "canvas, opener let go", "start, opener let go"]);
    expect([tab.win.opener, tab.listeners.size, tab.sources.length]).toEqual([null, 0, 1]);
    const fetched = await tab.sources[0]!();
    if (!fetched.ok) throw new Error(fetched.problem);
    expect(fetched.value.bundle).toBe(bundle);
    expect([...fetched.value.kept]).toEqual([7, 8, 9]);
  });

  test("a message from another window or origin is passed over and the listener stays; the opener's first is the one, and a refused one starts nothing (4b)", () => {
    const tab = playSide();
    tab.take();
    const level = (): unknown => ({ kind: PLAY_KIND, bundle: new Uint8Array([1]).buffer });
    tab.deliver({ source: {}, origin: ORIGIN, data: level() });
    tab.deliver({ source: null, origin: ORIGIN, data: level() });
    tab.deliver({ source: tab.opener, origin: "http://127.0.0.1:5173", data: level() });
    expect([tab.steps, tab.listeners.size]).toEqual([[`say: ${WAITING}`], 1]);
    tab.deliver({ source: tab.opener, origin: ORIGIN, data: { kind: READY_KIND } });
    expect([tab.steps, tab.listeners.size]).toEqual([[`say: ${WAITING}`, `say: ${NOT_A_LEVEL}`], 0]);
    // The level that follows comes too late: nothing starts, and the opener is let go only for a level taken.
    tab.deliver({ source: tab.opener, origin: ORIGIN, data: level() });
    expect([tab.sources.length, tab.win.opener]).toEqual([0, tab.opener]);
  });

  test("the level is read from own properties alone: the kind exactly, the bundle a plain ArrayBuffer, never a view or a shared buffer (4e)", () => {
    const buffer = (): ArrayBuffer => new Uint8Array([1, 2]).buffer;
    const refused: [string, unknown][] = [
      ["no object", null],
      ["a text", PLAY_KIND],
      ["a list", [PLAY_KIND, buffer()]],
      ["both inherited", Object.create({ kind: PLAY_KIND, bundle: buffer() }) as unknown],
      ["the kind inherited", Object.assign(Object.create({ kind: PLAY_KIND }) as object, { bundle: buffer() })],
      ["the kind a getter", Object.defineProperty({ bundle: buffer() }, "kind", { get: () => PLAY_KIND, enumerable: true })],
      ["the bundle a getter", Object.defineProperty({ kind: PLAY_KIND }, "bundle", { get: buffer, enumerable: true })],
      ["another kind", { kind: `${PLAY_KIND} `, bundle: buffer() }],
      ["the kind in capitals", { kind: PLAY_KIND.toUpperCase(), bundle: buffer() }],
      ["a view", { kind: PLAY_KIND, bundle: new Uint8Array([1, 2]) }],
      ["a data view", { kind: PLAY_KIND, bundle: new DataView(buffer()) }],
      ["a shared buffer", { kind: PLAY_KIND, bundle: new SharedArrayBuffer(2) }],
      ["a list of bytes", { kind: PLAY_KIND, bundle: [1, 2] }],
      ["no bundle", { kind: PLAY_KIND }],
    ];
    for (const [what, data] of refused) {
      const tab = playSide();
      tab.take();
      tab.deliver({ source: tab.opener, origin: ORIGIN, data });
      expect([tab.steps, tab.sources.length], what).toEqual([[`say: ${WAITING}`, `say: ${NOT_A_LEVEL}`], 0]);
    }
    const tab = playSide();
    tab.take();
    tab.deliver({ source: tab.opener, origin: ORIGIN, data: { kind: PLAY_KIND, bundle: buffer() } });
    expect(tab.sources).toHaveLength(1);
  });

  test("the size rule is the start's own: an empty bundle and one past the loader's cap are refused in its words, the cap itself taken (C2)", () => {
    const cap = 8 * 1024 * 1024;
    const empty = contentInHand(new ArrayBuffer(0));
    expect(empty.ok).toBe(false);
    // Each case reaches the start's rule once, with the very buffer delivered: the tab judges no size before it.
    for (const bytes of [0, cap + 1]) {
      const tab = playSide();
      tab.take();
      const bundle = new ArrayBuffer(bytes);
      tab.deliver({ source: tab.opener, origin: ORIGIN, data: { kind: PLAY_KIND, bundle } });
      expect([tab.steps, tab.sources.length], String(bytes)).toEqual([[`say: ${WAITING}`, `say: The level did not start: ${empty.ok ? "" : empty.problem}`], 0]);
      expect(tab.sizeRule.mock.calls.map(([given]) => given === bundle), String(bytes)).toEqual([true]);
    }
    const tab = playSide();
    tab.take();
    const bundle = new ArrayBuffer(cap);
    tab.deliver({ source: tab.opener, origin: ORIGIN, data: { kind: PLAY_KIND, bundle } });
    expect([tab.sources.length, tab.sizeRule.mock.calls.map(([given]) => given === bundle)]).toEqual([1, [true]]);
    // No second copy of the bound: the tab's code names no size of its own.
    expect(readFileSync(new URL("./take.ts", import.meta.url), "utf8")).not.toMatch(/\d{4,}|1024|MAX_BUNDLE/);
  });

  test("an opener that sends no level (the tool answers a tab once), and no opener (no tool opened the tab, or it was reloaded after its take), are each said in fixed words, and nothing starts (4d)", () => {
    const waiting = playSide();
    waiting.take();
    expect([waiting.steps, waiting.sources.length, waiting.listeners.size]).toEqual([[`say: ${WAITING}`], 0, 1]);
    const alone = playSide(false);
    alone.take();
    expect([alone.steps, alone.posted, alone.listeners.size, alone.sources.length]).toEqual([[`say: ${NO_OPENER}`], [], 0, 0]);
  });
});

describe("the door the play tab reaches the game's start through", () => {
  // Its names, pinned by the type check (tsconfig.test.json, in CI's toolchain run): a value start.ts adds or drops
  // fails it here, so the door stays the two the play tab calls (security-auditor's watch item 3 on step 1).
  const DOOR: Record<keyof typeof Start, true> = { contentInHand: true, startGame: true };

  test("holds exactly two names, and the client's exports map has its five entries and no catch-all (watch items 2 and 3)", () => {
    expect(Object.keys(DOOR).sort()).toEqual(["contentInHand", "startGame"]);
    const manifest = JSON.parse(readFileSync(new URL("../../../client/package.json", import.meta.url), "utf8")) as { exports: unknown };
    // The fourth, `./map`, is the door the level document opens, saves and copies a level through (E1; door.test.ts);
    // the fifth, `./verdict`, the door the tool's game check runs through (E2; page/check.test.ts).
    expect(manifest.exports).toStrictEqual({
      "./canonical-text": { types: "./src/camera/canonical-text.d.mts", default: "./src/camera/canonical-text.mjs" },
      "./map": "./src/app/map-door.ts",
      "./scene": "./src/render/scene.ts",
      "./start": "./src/app/start.ts",
      "./verdict": "./src/app/verdict.ts",
    });
  });
});
