// L2's browser specs (EDITOR_V2.md section 8, L2), on the built development page under the zip's small server
// (playwright.config.ts), in Chromium only. The level tool's Play hands its tab the bundle the tool's page holds: here
// the build's own with one box more, so the tab's drawn scene shows that it took the handed one (the taking control).
// The player's page, offered that same bundle by address, flag, storage and message, each offer seen to arrive, still
// plays only its own ./content.json: asked once, the build's map drawn, its requests the same set as before L2.
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { canonicalOf } from "../../../client/src/camera/canonical-text.mjs";
import { ADDRESS } from "../../playwright.config.ts";
import { needsBuild, report, running, scene } from "../skeleton/report.ts";

/** The build's bundle with one box more, written by the game's own canonical writer (the loader takes no other form). */
function oneBoxMore(): { boxes: number; text: string } {
  const bundle = JSON.parse(readFileSync(path.join(needsBuild(), "content.json"), "utf8")) as { files: { path: string; text: string }[] };
  const file = bundle.files.find((each) => each.path === "maps/test-scene.json");
  if (file === undefined) throw new Error("the built bundle holds no maps/test-scene.json");
  const map = JSON.parse(file.text) as { shapes: Record<string, unknown>[] };
  const boxes = map.shapes.filter((shape) => shape["type"] === "box").length;
  map.shapes.push({ id: "offered_box", max: [-28, 1, -20], min: [-30, 0, -22], type: "box" });
  file.text = canonicalOf(map);
  return { boxes, text: canonicalOf(bundle) };
}

const boxesDrawn = async (page: Page): Promise<number> => (await scene(page)).filter((object) => object.kind === "box").length;

/** Waits 60 blocks more after the last offer, so that a page that took one would have drawn it. */
const settle = async (page: Page): Promise<void> => running(page, (await report(page)).blocks + 60);

/**
 * The page's requests as a list with counts, in order of name; a file's hash is masked, another origin's whole address
 * kept. The browser's own ask for /favicon.ico, if it makes one, is no request of the page's (serve.mjs answers it).
 */
const masked = (urls: string[]): string[] =>
  urls
    .map((url) => (url.startsWith(`${ADDRESS}/`) ? new URL(url).pathname.replace(/-[\w-]{8}(?=\.(js|css|wasm)$)/, "-[hash]") : url))
    .filter((name) => name !== "/favicon.ico")
    .sort();

/** The player's page's requests before L2 (the same on L1's head and on L2's steps, three runs each), condition C8. */
const PLAYER_REQUESTS = [
  "/index.html", "/assets/index-[hash].js", "/assets/index-[hash].css", "/content.json", "/assets/worker-[hash].js", "/assets/overlay-[hash].js",
  "/assets/overlay-[hash].css", "/assets/report-[hash].js", "/assets/keys-[hash].js", "/assets/sim_wasm_bg-[hash].wasm", "/assets/panel-[hash].js",
  "/assets/panel-[hash].css",
].sort();

/**
 * The tool's own stylesheet in `page`: how many sheets of its name the page links, how many style rules they hold, and
 * the selectors among them that match an element there. The play tab is the tool's page itself (main.ts) and links the
 * same file, so none of its rules may match there (tool.css scopes each to the tool's own classes).
 */
const toolStyles = (page: Page): Promise<{ sheets: number; rules: number; matching: string[] }> =>
  page.evaluate(() => {
    const sheets = [...document.styleSheets].filter((sheet) => /\/editor-assets\/editor-[\w-]{8}\.css$/.test(sheet.href ?? ""));
    const rules = sheets.flatMap((sheet) => [...sheet.cssRules]).filter((rule) => rule instanceof CSSStyleRule);
    return { sheets: sheets.length, rules: rules.length, matching: rules.map((rule) => rule.selectorText).filter((selector) => document.querySelector(selector) !== null) };
  });

type Offered = {
  __heard: { from: string; blocks: number }[];
  __offer(): void;
  __shamblePlay: { kind: string; bundle: ArrayBuffer };
  __shambleReport?(): { blocks: number };
};

/**
 * In the player's page alone, before its own scripts (an init script) or while it waits for its content (an
 * evaluate): the bundle offered as a window global and in IndexedDB, its address as the window's name, and in both
 * storages, under the names a reader would try, the level itself beside its address; and, by `__offer`, on
 * BroadcastChannel and by a message to the page itself in the hand-over's own shape, the buffer transferred (by an
 * init script at once, while no Worker exists). Listeners of the test's own hear each message, with the blocks the
 * page had then.
 */
function offer({ text, address }: { text: string; address: string }): void {
  if (location.pathname !== "/index.html") return;
  const own = window as unknown as Offered;
  const bytes = (): ArrayBuffer => new TextEncoder().encode(text).buffer;
  const heard = (from: string): void => void own.__heard.push({ from, blocks: own.__shambleReport?.().blocks ?? 0 });
  own.__heard = [];
  own.__shamblePlay = { kind: "shamble-play", bundle: bytes() };
  window.name = address;
  const stored = [["shamble-play", address], ["content", text], ["bundle", address]] as const;
  for (const store of [localStorage, sessionStorage]) for (const [key, value] of stored) store.setItem(key, value);
  const opened = indexedDB.open("shamble", 1);
  opened.onupgradeneeded = () => opened.result.createObjectStore("content");
  opened.onsuccess = () => opened.result.transaction("content", "readwrite").objectStore("content").put(bytes(), "bundle");
  addEventListener("message", (event: MessageEvent<{ kind?: unknown } | null>) => {
    if (event.data?.kind === "shamble-play") heard(event.source === window ? "the page" : event.source === window.opener ? "the opener" : "another window");
  });
  const names = ["shamble", "shamble-play", "content"];
  for (const name of names) new BroadcastChannel(name).addEventListener("message", () => heard(`BroadcastChannel ${name}`));
  const casts = names.map((name) => new BroadcastChannel(name));
  own.__offer = () => {
    const bundle = bytes();
    window.postMessage({ kind: "shamble-play", bundle }, { targetOrigin: location.origin, transfer: [bundle] });
    for (const cast of casts) cast.postMessage({ kind: "shamble-play", bundle: bytes() });
  };
  addEventListener("DOMContentLoaded", () => own.__offer());
}

const KINDS = ["the page", "BroadcastChannel shamble", "BroadcastChannel shamble-play", "BroadcastChannel content"];

/** What the test's listeners heard, in order of name: each message's sender, and whether the match then ran. */
const heard = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as unknown as Offered).__heard.map(({ from, blocks }) => `${from}: ${blocks === 0 ? "no block yet" : blocks >= 90 ? "running" : `${blocks} blocks`}`).sort());

/** Each sender heard once before the match and once while it runs. */
const twice = (senders: string[]): string[] => senders.flatMap((from) => [`${from}: no block yet`, `${from}: running`]).sort();

test("the tool's Play: the tab takes the bundle it is handed, asks for no content, and ends by the hook or by closing", async ({ context, page }) => {
  needsBuild();
  const level = oneBoxMore();
  // The tool's page takes its bundle once, at load: here the one-box-more level. Only the tool's page is routed.
  await page.route(`${ADDRESS}/content.json`, (route) => route.fulfill({ contentType: "application/json", body: level.text }));
  const asked: string[] = [];
  context.on("request", (request) => asked.push(new URL(request.url()).pathname));
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  await page.goto("/editor.html");
  const play = page.getByRole("button", { name: "Play" });
  await expect(play).toBeEnabled();
  // Play plays the build's test scene until E3 hands it the level on the page: its title says so before a press, its
  // words while the tab is open and after it closes (art-director's AD-E2-1 on E2).
  await expect(play).toHaveAttribute("title", "Plays the game's test scene in its own tab, not the level on this page.");
  // Before Play, the tool's page has loaded no game: its page, its one script, its one stylesheet (E2) and the build's
  // content alone.
  expect(masked(asked.map((name) => `${ADDRESS}${name}`))).toEqual(["/content.json", "/editor-assets/editor-[hash].css", "/editor-assets/editor-[hash].js", "/editor.html"]);
  // On the tool's page its stylesheet's rules apply: the check below reads them.
  const styles = await toolStyles(page);
  expect(styles.sheets).toBe(1);
  expect(styles.matching.length).toBeGreaterThan(0);
  for (const end of ["the development hook", "closing the tab"]) {
    const from = asked.length;
    const [tab] = await Promise.all([context.waitForEvent("page"), play.click()]);
    expect(tab.url(), end).toBe(`${ADDRESS}/editor.html#play`);
    await expect(play).toBeDisabled();
    await expect(page.locator("#play-status")).toHaveText("The test scene plays in its own tab: close it to come back.");
    await running(tab);
    expect(await boxesDrawn(tab), end).toBe(level.boxes + 1);
    // The play tab links the tool's stylesheet too, and none of its rules matches there.
    expect(await toolStyles(tab), end).toEqual({ sheets: 1, rules: styles.rules, matching: [] });
    expect(await tab.evaluate(() => window.opener === null), end).toBe(true);
    expect(asked.slice(from).filter((name) => name === "/content.json"), end).toEqual([]);
    const closed = tab.waitForEvent("close");
    if (end === "closing the tab") await tab.close();
    // The hook runs after the evaluate has answered, so the tab never closes under it.
    else await tab.evaluate(() => void setTimeout(() => (window as unknown as { __shambleEndPlay(): void }).__shambleEndPlay(), 0));
    await closed;
    await expect(play).toBeEnabled();
    await expect(page.locator("#play-status")).toHaveText("The play tab is closed: Play opens the test scene again.");
  }
  expect(asked.filter((name) => name === "/content.json")).toEqual(["/content.json"]);
  expect(errors).toEqual([]);
});

test("the player's page, offered that bundle by address, flag, storage, BroadcastChannel and message, plays only ./content.json", async ({ context }) => {
  needsBuild();
  const level = oneBoxMore();
  const address = "/offered/content.json";
  // The offered address answers: its delivery control fetches it, last.
  await context.route(`${ADDRESS}${address}`, (route) => route.fulfill({ contentType: "application/json", body: level.text }));
  await context.addInitScript(offer, { text: level.text, address });
  const asked: string[] = [];
  context.on("request", (request) => asked.push(request.url()));
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  // By address and flag (the names beside the page's own run and pad flags), with all of the above at once.
  const page = await context.newPage();
  await page.goto(`/index.html?run=offered&pad=0&content=${address}&bundle=${address}#content=${address}`);
  await running(page);
  await page.evaluate(() => (window as unknown as Offered).__offer());
  await expect.poll(() => heard(page)).toEqual(twice(KINDS));
  await settle(page);
  expect(await boxesDrawn(page)).toBe(level.boxes);
  expect(masked(asked)).toEqual(PLAYER_REQUESTS);
  const worker = asked.findIndex((url) => /\/assets\/worker-[\w-]{8}\.js$/.test(url));
  expect(asked.indexOf(`${ADDRESS}/content.json`), "content.json before the Worker's script").toBeLessThan(worker);

  // Each offer reached the page: the global and the name are there, both storages and IndexedDB read back, and the
  // offered address answers (the one request for it in the test).
  const back = await page.evaluate(async (offered) => {
    const stored = await new Promise<unknown>((done) => {
      const opened = indexedDB.open("shamble");
      opened.onsuccess = () => {
        const read = opened.result.transaction("content").objectStore("content").get("bundle");
        read.onsuccess = () => done(read.result);
      };
    });
    const answer = await fetch(offered);
    return {
      global: (window as unknown as Offered).__shamblePlay.bundle.byteLength,
      name: window.name,
      storage: [localStorage, sessionStorage].flatMap((store) => ["shamble-play", "content", "bundle"].map((key) => store.getItem(key))),
      indexedDB: stored instanceof ArrayBuffer ? stored.byteLength : -1,
      address: [answer.status, (await answer.text()).length],
    };
  }, address);
  const size = level.text.length;
  const storage = [address, level.text, address, address, level.text, address];
  expect(back).toEqual({ global: size, name: address, storage, indexedDB: size, address: [200, size] });
  expect(errors).toEqual([]);
});

test("the player's page at the play tab's address, offered that bundle by its opener and every way while it waits, plays only ./content.json", async ({ context }) => {
  needsBuild();
  const level = oneBoxMore();
  // The opener is a page of the same origin. The page's content is held until the first offers are made, so that no
  // Worker exists yet; then it goes on.
  await context.route(`${ADDRESS}/opener.html`, (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>opener</title>" }));
  let release = (): void => undefined;
  const held = new Promise<void>((done) => (release = done));
  await context.route(`${ADDRESS}/content.json`, async (route) => {
    await held;
    await route.continue();
  });
  const asked: string[] = [];
  context.on("request", (request) => asked.push(request.url()));
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  const opener = await context.newPage();
  await opener.goto("/opener.html");
  const [player] = await Promise.all([
    context.waitForEvent("page"),
    opener.evaluate(() => void ((window as unknown as { tab: Window | null }).tab = window.open("/index.html#play"))),
  ]);
  const offerAll = async (): Promise<void> => {
    await player.evaluate(() => (window as unknown as Offered).__offer());
    await opener.evaluate((text) => {
      const bundle = new TextEncoder().encode(text).buffer;
      (window as unknown as { tab: Window }).tab.postMessage({ kind: "shamble-play", bundle }, { targetOrigin: location.origin, transfer: [bundle] });
    }, level.text);
  };
  await expect.poll(() => asked.filter((url) => url === `${ADDRESS}/content.json`).length).toBe(1);
  await player.evaluate(offer, { text: level.text, address: "/offered/content.json" });
  await offerAll();
  const senders = [...KINDS, "the opener"];
  await expect.poll(() => heard(player)).toEqual(senders.map((from) => `${from}: no block yet`).sort());
  release();
  await running(player);
  await offerAll();
  await expect.poll(() => heard(player)).toEqual(twice(senders));
  await settle(player);
  expect(await boxesDrawn(player)).toBe(level.boxes);
  expect(masked(asked)).toEqual([...PLAYER_REQUESTS, "/opener.html"].sort());
  expect(errors).toEqual([]);
});
