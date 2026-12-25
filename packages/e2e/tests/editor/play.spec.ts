// L2's and E3's browser specs (EDITOR_V2.md section 8, L2 and E3), on the built development page under the zip's small
// server (playwright.config.ts), in Chromium only. The level tool's Play hands its tab the play copy of the level on its
// page: here the build's test scene with one box more, which the page opened from the bundle it was handed, and one box
// drawn in the tool before Play, so the tab's drawn scene shows that it took the level as it stands (the taking
// control); its soldier stands at the level's first spawn by the game's order; while the tab is open Play and his
// menu's item are off, an edit included. His right-click menu's "Play from here" stands the soldier where he
// right-clicked, on a ramp, to the millimetre: the level's first spawn by byte moved there, its facing kept in the copy
// the tab is handed, that spawn neither first nor last in the list nor first by locale, so his place proves the order
// the tab played by; W moves him; the item, off while the tab is open, opens no tab by click or key; and closing the
// tab brings the tool back as it was. A level the
// tool takes and the game refuses (collision.rs's chain, chain.ts) is said on the play tab in the game's own words.
// The player's page, offered that same bundle by address, flag, storage and message, each offer seen to arrive, still
// plays only its own ./content.json: asked once, the build's map drawn, its requests the same set as before L2.
// E5's shooting range, played from his right-click at its stairs' foot: the key the camera's turn sends along -x
// (move.ts) walks him up onto the high ground, 4 m up, and its opposite walks him back down to the floor, on the ground
// at every tick read on the way.
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { canonicalOf } from "../../../client/src/camera/canonical-text.mjs";
import { actionBit, BINDINGS } from "../../../client/src/input/actions.ts";
import { moveWord } from "../../../client/src/input/move.ts";
import { RANGE_BOUNDS, RANGE_WORDS } from "../../../editor/src/document/range.ts";
import { COPIED, OPENED, SCENE_OPEN } from "../../../editor/src/page/files.ts";
import { frame, toScreen } from "../../../editor/src/view/plan-math.ts";
import { ADDRESS } from "../../playwright.config.ts";
import { builtText, needsBuild, report, running, scene, soldier } from "../skeleton/report.ts";
import { chainMap, chainOfCollision, type Kept } from "./chain.ts";

/** The build's bundle and the file of its test scene, as its content.json holds them. */
function builtBundle(): { bundle: { files: { path: string; text: string }[] }; file: { path: string; text: string } } {
  const bundle = JSON.parse(readFileSync(path.join(needsBuild(), "content.json"), "utf8")) as { files: { path: string; text: string }[] };
  const file = bundle.files.find((each) => each.path === "maps/test-scene.json");
  if (file === undefined) throw new Error("the built bundle holds no maps/test-scene.json");
  return { bundle, file };
}

type Spawned = { readonly id: string; readonly at: readonly number[]; readonly facing_deg: number };

/**
 * The build's bundle with one box more, written by the game's own canonical writer (the loader takes no other form);
 * its boxes before, its bounds, and the spawn a match starts at: the one whose id is least by byte (soldiers.rs).
 */
function oneBoxMore(): { boxes: number; text: string; bounds: Kept["bounds"]; first: Spawned } {
  const { bundle, file } = builtBundle();
  const map = JSON.parse(file.text) as { bounds: Kept["bounds"]; spawns: Spawned[]; shapes: Record<string, unknown>[] };
  const boxes = map.shapes.filter((shape) => shape["type"] === "box").length;
  map.shapes.push({ id: "offered_box", max: [-28, 1, -20], min: [-30, 0, -22], type: "box" });
  file.text = canonicalOf(map);
  const first = [...map.spawns].sort((a, b) => (a.id < b.id ? -1 : 1))[0];
  if (first === undefined) throw new Error("the built test scene holds no spawn");
  return { boxes, text: canonicalOf(bundle), bounds: map.bounds, first };
}

const boxesDrawn = async (page: Page): Promise<number> => (await scene(page)).filter((object) => object.kind === "box").length;

/**
 * Whether the play tab's soldier stands at `at`, to the millimetre on each axis. His facing is not read there: the game
 * turns him to the cursor's aim from its first frames (movement.spec.ts: his facing is the way from his feet to the aim).
 */
const standsAt = (soldier: { x: number; y: number; z: number }, at: readonly number[]): boolean[] =>
  [soldier.x, soldier.y, soldier.z].map((value, axis) => Math.abs(value - (at[axis] ?? Number.NaN)) <= 0.001);

/**
 * Before a page's own scripts: the bundle the play tab is handed, kept as text by a listener ahead of its own. In every
 * page: a tab opened by window.open runs it in its first document (about:blank, no #play yet), whose window, and so this
 * listener, the tab keeps when it loads the same origin's page.
 */
function keepHanded(): void {
  addEventListener("message", (event: MessageEvent<{ kind?: unknown; bundle?: unknown } | null>) => {
    if (event.data?.kind === "shamble-play" && event.data.bundle instanceof ArrayBuffer) (window as unknown as { __handed: string }).__handed = new TextDecoder().decode(event.data.bundle);
  });
}

const field = (page: Page, name: string) => page.locator(`.inspector input[name="${name}"]`);
const item = (page: Page) => page.getByRole("menuitem", { name: "Play from here", exact: true });

/** The plan view framed by Home, as it frames `bounds` (plan-math.ts, `frame`): a world point's place on the page. */
async function framed(page: Page, bounds: Kept["bounds"]): Promise<(x: number, z: number) => [number, number]> {
  await page.keyboard.press("Home");
  const canvas = await page.getByLabel("Plan view", { exact: true }).boundingBox();
  if (canvas === null) throw new Error("the plan view is not laid out");
  const view = frame(bounds, canvas.width, canvas.height);
  return (x, z) => {
    const [sx, sy] = toScreen(view, x, z);
    return [canvas.x + sx, canvas.y + sy];
  };
}

/** A drag of the left button between two points of the page. */
async function drag(page: Page, from: [number, number], to: [number, number]): Promise<void> {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 6 });
  await page.mouse.up();
}

/** A level's text opened by Open, as a paste leaves it in its box. */
async function openText(page: Page, text: string): Promise<void> {
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await page.getByRole("textbox", { name: "The level's text to open", exact: true }).fill(text);
  await page.getByRole("button", { name: "Open this text", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(OPENED);
}

/** The play tab's development hook ends the match after the evaluate has answered, so the tab never closes under it. */
async function endByHook(tab: Page): Promise<void> {
  const closed = tab.waitForEvent("close");
  await tab.evaluate(() => void setTimeout(() => (window as unknown as { __shambleEndPlay(): void }).__shambleEndPlay(), 0));
  await closed;
}

/** Case B's ramp: 16 m along x, rising 2 m toward +x; more than 10 m from every spawn and from the box. */
const RAMP = { id: "ramp_a", max: [8, 2, -4], min: [-8, 0, -12], rises_toward: "+x", type: "ramp" } as const;
/** Case B's level's bounds. */
const FROM_HERE_BOUNDS = { max: [40, 20, 40], min: [-40, 0, -40] };

/**
 * Case B's level (plan-e3 section 4, condition C2): its spawns listed so that the game's first, "a-b" by byte, is
 * neither the list's first nor its last, nor first by localeCompare ("a_b"), and faces a way the others do not (45
 * degrees, where they face 90); the ramp, and a box 6 m across, 1.5 m tall until the test types 2 as his Brave check
 * does, each more than 10 m from every spawn and from the other.
 */
const FROM_HERE = canonicalOf({
  bounds: FROM_HERE_BOUNDS,
  format: MAP_FORMAT,
  id: "from-here",
  regions: [],
  shapes: [RAMP, { id: "box_a", max: [18, 1.5, 12], min: [12, 0, 6], type: "box" }],
  spawns: [
    { at: [-30, 0, -30], facing_deg: 90, id: "street_2" },
    { at: [-30, 0, 30], facing_deg: 45, id: "a-b" },
    { at: [30, 0, -30], facing_deg: 90, id: "a_b" },
    { at: [30, 0, 30], facing_deg: 90, id: "street_10" },
  ],
  version: MAP_VERSION,
});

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
  // The two live panels: the camera's and the gun's, and the pieces they share.
  "/assets/gun-panel-[hash].js", "/assets/settings-[hash].js", "/assets/settings-[hash].css",
  // The development server's word on a saved content file: a built page loads it and hears nothing (content-watch.ts).
  "/assets/content-watch-[hash].js",
].sort();

/**
 * The tool's own stylesheet in `page`: how many sheets of its name the page links, how many style rules they hold, and
 * the selectors among them that match an element there. The play tab is the tool's page itself (main.ts) and links the
 * same file, so none of its rules may match there (tool.css scopes each to the tool's own classes). Every style rule is
 * read, a nested one too (inside @media, @supports, @layer or another rule: engine-architect's EA-E2-4 on E2).
 */
const toolStyles = (page: Page): Promise<{ sheets: number; rules: number; matching: string[] }> =>
  page.evaluate(() => {
    const sheets = [...document.styleSheets].filter((sheet) => /\/editor-assets\/editor-[\w-]{8}\.css$/.test(sheet.href ?? ""));
    const styleRules = (list: CSSRuleList): CSSStyleRule[] =>
      [...list].flatMap((rule) => [...(rule instanceof CSSStyleRule ? [rule] : []), ...("cssRules" in rule ? styleRules((rule as CSSGroupingRule).cssRules) : [])]);
    const rules = sheets.flatMap((sheet) => styleRules(sheet.cssRules));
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

test("the tool's Play plays the level on the page, a box drawn first: the tab asks for no content, its soldier at the first spawn; Play and the item off while it is open, an edit too; ended by the hook", async ({ context, page }) => {
  needsBuild();
  const level = oneBoxMore();
  // The tool's page takes its bundle once, at load: here the one-box-more level. Only the tool's page is routed.
  await page.route(`${ADDRESS}/content.json`, (route) => route.fulfill({ contentType: "application/json", body: level.text }));
  const asked: string[] = [];
  context.on("request", (request) => asked.push(new URL(request.url()).pathname));
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  const play = page.getByRole("button", { name: "Play", exact: true });
  await expect(play).toBeEnabled();
  // Since E3 Play plays the level on the page: its title says so before a press, its words while the tab is open and
  // after it closes (art-director's AD-E2-1 on E2; the words are defaults for his veto).
  await expect(play).toHaveAttribute("title", "Plays the level on this page in its own tab, from its first spawn, ringed in the plan view.");
  // Before Play, the tool's page has loaded no game: its page, its one script, its one stylesheet (E2) and the build's
  // content alone.
  expect(masked(asked.map((name) => `${ADDRESS}${name}`))).toEqual(["/content.json", "/editor-assets/editor-[hash].css", "/editor-assets/editor-[hash].js", "/editor.html"]);
  // On the tool's page its stylesheet's rules apply: the check below reads them.
  const styles = await toolStyles(page);
  expect(styles.sheets).toBe(1);
  expect(styles.matching.length).toBeGreaterThan(0);
  // One box drawn on bare ground before Play (Box, and a drag snapped to 4 by 4 m), so the tab must take the level as
  // it stands, not the bundle the page was handed.
  const at = await framed(page, level.bounds);
  await page.keyboard.press("b");
  await drag(page, at(60.1, -19.9), at(63.9, -16.1));
  await expect(page.locator(".inspector-title")).toHaveText(/^Box box_\d+$/);
  const from = asked.length;
  const [tab] = await Promise.all([context.waitForEvent("page"), play.click()]);
  expect(tab.url()).toBe(`${ADDRESS}/editor.html#play`);
  await expect(play).toBeDisabled();
  await expect(page.locator("#play-status")).toHaveText("The level plays in its own tab: close that tab to come back here.");
  await running(tab);
  expect(await boxesDrawn(tab)).toBe(level.boxes + 2);
  // The soldier at the level's first spawn by the game's order (condition C5).
  const soldier = (await report(tab)).soldier;
  if (soldier === null) throw new Error("the play tab has no soldier");
  expect(standsAt(soldier, level.first.at), `${level.first.id}: ${JSON.stringify(soldier)}`).toEqual([true, true, true]);
  // The play tab links the tool's stylesheet too, and none of its rules matches there.
  expect(await toolStyles(tab)).toEqual({ sheets: 1, rules: styles.rules, matching: [] });
  expect(await tab.evaluate(() => window.opener === null)).toBe(true);
  expect(asked.slice(from).filter((name) => name === "/content.json")).toEqual([]);
  // While the tab is open an edit leaves Play off, and his menu's item is off with its reason; Escape closes the menu.
  await field(page, "height").fill("4");
  await field(page, "height").press("Enter");
  await expect(field(page, "height")).toHaveValue("4");
  await expect(play).toBeDisabled();
  await page.mouse.click(...at(30, 15), { button: "right" });
  await expect(item(page)).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator(".menu-line")).toHaveText("A play tab is open: close it first.");
  await page.keyboard.press("Escape");
  await expect(item(page)).toBeHidden();
  await endByHook(tab);
  await expect(play).toBeEnabled();
  await expect(page.locator("#play-status")).toHaveText("The play tab is closed: you are back where you were.");
  expect(asked.filter((name) => name === "/content.json")).toEqual(["/content.json"]);
  expect(errors).toEqual([]);
});

test("his menu's \"Play from here\": the soldier stands where he right-clicked, on the ramp, from the first spawn by byte, its facing kept; W moves him; the item off while the tab is open; closing the tab brings back the tool as it was", async ({ context, page }) => {
  needsBuild();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await context.addInitScript(keepHanded);
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  // The order proven here: "a-b" is first by byte, and neither first nor last in the list, nor first by locale.
  const ids = ["street_2", "a-b", "a_b", "street_10"];
  expect([[...ids].sort((a, b) => (a < b ? -1 : 1))[0], ids[0], ids.at(-1), [...ids].sort((a, b) => a.localeCompare(b))[0]]).toEqual(["a-b", "street_2", "street_10", "a_b"]);
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  await openText(page, FROM_HERE);
  const at = await framed(page, FROM_HERE_BOUNDS);
  const play = page.getByRole("button", { name: "Play", exact: true });
  const undo = page.getByRole("button", { name: "Undo", exact: true });
  const line = page.locator(".menu-line");

  // One edit, as his Brave check makes it: the box selected and its height typed, 2 m. His right-click on it stands
  // him on its top.
  await page.mouse.click(...at(15, 9));
  await expect(page.locator(".inspector-title")).toHaveText("Box box_a");
  await field(page, "height").fill("2");
  await field(page, "height").press("Enter");
  await page.mouse.click(...at(15, 9), { button: "right" });
  await expect(item(page)).toBeFocused();
  await expect(line).toHaveText(/^From x 1[45]\.\d{3} m, z [89]\.\d{3} m, standing at 2\.000 m\.$/);
  await page.keyboard.press("Escape");
  await expect(item(page)).toBeHidden();

  // What the tool shows: the level's text (by Copy, into a clipboard emptied first, which answers the page in front),
  // the selection and its numbers, the plan view's pixels (with its height on the page, so a change of layout reads as
  // one), and whether it has a step to undo.
  const state = async (): Promise<unknown> => {
    await page.bringToFront();
    await page.evaluate(() => navigator.clipboard.writeText(""));
    await page.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(page.locator("#status")).toHaveText(COPIED);
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).not.toBe("");
    return {
      text: await page.evaluate(() => navigator.clipboard.readText()),
      selected: await page.locator(".inspector-title").textContent(),
      numbers: await Promise.all(["x", "z", "width", "length", "height", "bottom"].map((name) => field(page, name).inputValue())),
      plan: await page.locator("canvas.plan").evaluate(async (canvas: HTMLCanvasElement) => {
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const pixels = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height).data ?? new Uint8ClampedArray();
        let hash = 2_166_136_261;
        for (const byte of pixels) hash = Math.imul(hash ^ byte, 16_777_619) >>> 0;
        return `${canvas.width} by ${canvas.height}, ${canvas.getBoundingClientRect().height} CSS pixels high: ${hash.toString(16)}`;
      }),
      undo: await undo.isEnabled(),
    };
  };
  const before = await state();

  // The press: a right-click on the ramp a quarter of its run from its low edge. The line gives the point, to the
  // millimetre, and the ramp's height there by its own numbers, rounded up to the millimetre as the tool rounds.
  await page.mouse.click(...at(-4, -8), { button: "right" });
  await expect(item(page)).toBeFocused();
  const words = (await line.textContent()) ?? "";
  const said = /^From x (-?\d+\.\d{3}) m, z (-?\d+\.\d{3}) m, standing at (\d+\.\d{3}) m\.$/.exec(words);
  if (said === null) throw new Error(`the menu's line: ${words}`);
  const [x, z, y] = [said[1], said[2], said[3]].map(Number) as [number, number, number];
  expect([Math.abs(x + 4) < 0.25, Math.abs(z + 8) < 0.25], words).toEqual([true, true]);
  const rise = RAMP.min[1] + ((RAMP.max[1] - RAMP.min[1]) * (x - RAMP.min[0])) / (RAMP.max[0] - RAMP.min[0]);
  expect(y, words).toBe(Math.ceil(rise * 1_000 - 1e-3) / 1_000);

  const [tab] = await Promise.all([context.waitForEvent("page"), item(page).click()]);
  await expect(item(page)).toBeHidden();
  await running(tab);
  // The copy the tab was handed moves "a-b" alone to the line's point, its facing kept, every other spawn where it was;
  // and he stands at that point, grounded on the ramp: the game's own first spawn is "a-b", by byte, which the tool
  // moved (by list order or by locale he would stand at another's place). So he starts at "a-b"'s facing, 45 degrees
  // (soldiers.rs: a match spawns at its first spawn's heading), until the game turns him to the cursor.
  const handed = JSON.parse(await tab.evaluate(() => (window as unknown as { __handed: string }).__handed)) as { files: { path: string; text: string }[] };
  const played = JSON.parse(handed.files.find((file) => file.path === "maps/test-scene.json")?.text ?? "{}") as { spawns?: unknown };
  expect(played.spawns).toEqual([
    { at: [-30, 0, -30], facing_deg: 90, id: "street_2" },
    { at: [x, y, z], facing_deg: 45, id: "a-b" },
    { at: [30, 0, -30], facing_deg: 90, id: "a_b" },
    { at: [30, 0, 30], facing_deg: 90, id: "street_10" },
  ]);
  const soldier = (await report(tab)).soldier;
  if (soldier === null) throw new Error("the play tab has no soldier");
  expect(standsAt(soldier, [x, y, z]), JSON.stringify(soldier)).toEqual([true, true, true]);
  expect(soldier.grounded).toBe(true);
  // W held, in the play tab in front, moves him.
  await tab.bringToFront();
  const blocks = (await report(tab)).blocks;
  await tab.keyboard.down("KeyW");
  await running(tab, blocks + 30);
  await tab.keyboard.up("KeyW");
  const moved = (await report(tab)).soldier;
  expect(Math.hypot((moved?.x ?? soldier.x) - soldier.x, (moved?.z ?? soldier.z) - soldier.z)).toBeGreaterThan(0.5);

  // While the tab is open, back in the tool's tab, the menu's item is off with its reason, and neither its click nor
  // its key opens a tab (window.open counted).
  await page.bringToFront();
  await page.evaluate(() => {
    const kept = window as unknown as { __opened: number };
    const open = window.open.bind(window);
    kept.__opened = 0;
    window.open = (...given: Parameters<typeof window.open>) => {
      kept.__opened += 1;
      return open(...given);
    };
  });
  await page.mouse.click(...at(-4, -8), { button: "right" });
  await expect(item(page)).toHaveAttribute("aria-disabled", "true");
  await expect(line).toHaveText("A play tab is open: close it first.");
  // Forced: Playwright waits on an item marked off, where his click lands at once.
  await item(page).click({ force: true });
  await item(page).press("Enter");
  await expect(item(page)).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __opened: number }).__opened)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(item(page)).toBeHidden();

  // The tab closed: Play on again, its words, and the tool as it was before the press.
  const closed = tab.waitForEvent("close");
  await tab.close();
  await closed;
  await expect(play).toBeEnabled();
  await expect(page.locator("#play-status")).toHaveText("The play tab is closed: you are back where you were.");
  expect(await state()).toEqual(before);
  // Its one step to undo is the typed height.
  await undo.click();
  await expect(field(page, "height")).toHaveValue("1.5");
  await expect(undo).toBeDisabled();
  expect(errors).toEqual([]);
});

/** His position and footing at one tick, as the play tab's own report gives them. */
type TickRead = { tick: number; x: number; y: number; z: number; grounded: boolean };

/**
 * Before a page's scripts (an init script, so it reaches the play tab the tool opens): his every tick, read through the
 * page's own report by a listener after the page's own on its Worker, at every block, as report.ts's `watch` reads a
 * page it opens; so no tick is missed however slowly the page draws.
 */
function sampleTicks(): void {
  const kept = window as unknown as { __rangeTicks: TickRead[] };
  kept.__rangeTicks = [];
  const add = EventTarget.prototype.addEventListener;
  let added = false;
  Worker.prototype.addEventListener = function (this: Worker, ...given: Parameters<typeof add>): void {
    add.apply(this, given);
    if (given[0] !== "message" || added) return;
    added = true;
    add.call(this, "message", () => {
      const data = (window as unknown as { __shambleReport?: () => { tick: number; soldier: Omit<TickRead, "tick"> | null } }).__shambleReport?.();
      const own = data?.soldier ?? null;
      if (data === undefined || own === null || kept.__rangeTicks.at(-1)?.tick === data.tick) return;
      kept.__rangeTicks.push({ tick: data.tick, x: own.x, y: own.y, z: own.z, grounded: own.grounded });
    });
  };
}

test("the shooting range (E5): from his right-click at the stairs' foot, the key the camera's turn sends along -x walks him up onto the high ground, 4 m up, and its opposite back down to the floor, on the ground at every tick read", async ({ context, page }) => {
  needsBuild();
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  await page.getByRole("button", { name: "Range", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(RANGE_WORDS);
  const at = await framed(page, RANGE_BOUNDS);
  // On the floor 1 m past the stairs' foot (x 8.5) and 2.5 m in from their +z side (z -18): the climbing key drifts him
  // toward -z, about 0.37 m for each metre along on the treads (the wall along their -z side is there for a climb begun
  // further in), and the key back drifts him toward +z, about 0.50 m a metre, so he comes down inside their 10 m, on the
  // treads all the way (from the platform's +z half S alone walks off their open side: AD-E5-3, lane 3's status).
  await page.mouse.click(...at(9.5, -20.5), { button: "right" });
  await expect(item(page)).toBeFocused();
  await expect(page.locator(".menu-line")).toHaveText(/^From x 9\.\d{3} m, z -20\.\d{3} m, standing at 0\.000 m\.$/);
  // His every tick, read in the tab from its first block on (sampleTicks, below): CI's tab draws few frames, so a reader
  // at each frame read 26 there.
  await context.addInitScript(sampleTicks);
  const [tab] = await Promise.all([context.waitForEvent("page"), item(page).click()]);
  await running(tab);
  await tab.bringToFront();
  // The camera's turn as the content gives it, which the drawn camera reaches before he moves (the keys follow it).
  const turn = (JSON.parse(builtText("camera/follow.json")) as { turn_deg: number }).turn_deg * (Math.PI / 180);
  await expect.poll(async () => Math.abs((await report(tab)).cameraYaw - turn) < 1e-6, { timeout: 20_000 }).toBe(true);
  // The four keys' moves at that turn (move.ts: x in the word's low byte, z in the next, each signed): the one going most
  // along -x climbs, the one going most along +x comes down. At the content's 64 degrees they are W and S.
  const moves = BINDINGS.flatMap((row) => {
    if (!("key" in row) || !(row.action === "forward" || row.action === "left" || row.action === "back" || row.action === "right")) return [];
    const word = moveWord(actionBit(row.action), turn);
    return [{ key: row.key, x: (word << 24) >> 24, z: (word << 16) >> 24 }];
  });
  const up = [...moves].sort((a, b) => a.x - b.x)[0];
  const down = [...moves].sort((a, b) => b.x - a.x)[0];
  if (up === undefined || down === undefined) throw new Error("no move keys");
  expect([up.key, down.key]).toEqual(["KeyW", "KeyS"]);
  const start = await soldier(tab, (own) => own.grounded, "he stands at the stairs' foot");
  expect(start.y).toBe(0);
  await tab.keyboard.down(up.key);
  // On the platform (x -7 to -4, z -30 to -18): his circle (0.4 m) wholly over it, 4 m up, on the ground.
  const top = await soldier(tab, (own) => own.grounded && own.y >= 3.999 && own.x <= -4.4, "he stands on the high ground");
  await tab.keyboard.up(up.key);
  expect([top.x >= -7 && top.x <= -4.4, top.z >= -30 && top.z <= -18, Math.abs(top.y - 4) < 0.001], JSON.stringify(top)).toEqual([true, true, true]);
  await tab.keyboard.down(down.key);
  const floor = await soldier(tab, (own) => own.grounded && own.y <= 0.001 && own.x >= 9, "he is back on the floor past the stairs' foot");
  await tab.keyboard.up(down.key);
  expect(floor.y).toBe(0);
  const read = await tab.evaluate(() => (window as unknown as { __rangeTicks: TickRead[] }).__rangeTicks);
  // From his first tick read to the last, no more than two ticks between reads (a fall past the snap-down lasts about
  // four, the test-engineer's E5 review); up and down, on the ground at every one, never higher than the platform's top.
  const gaps = read.slice(1).map((sample, index) => sample.tick - (read[index]?.tick ?? sample.tick));
  expect(read.length).toBeGreaterThan(60);
  expect(Math.max(...gaps), `${read.length} ticks read, from ${read[0]?.tick} to ${read.at(-1)?.tick}`).toBeLessThanOrEqual(2);
  expect(read.filter((sample) => !sample.grounded || sample.y > 4.001)).toEqual([]);
  expect(Math.max(...read.map((sample) => sample.y))).toBeCloseTo(4, 3);
  const closed = tab.waitForEvent("close");
  await tab.close();
  await closed;
  expect(errors).toEqual([]);
});

test("a level the tool takes and the game refuses (collision.rs's chain, one cube past the most depth): the play tab says why in the game's own words; the tool as it was", async ({ context, page }) => {
  needsBuild();
  const errors: string[] = [];
  context.on("weberror", (error) => errors.push(error.error().message));
  const { corners, most, words } = chainOfCollision();
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  await openText(page, canonicalOf(chainMap(JSON.parse(builtBundle().file.text) as Kept, corners, most + 1)));
  const play = page.getByRole("button", { name: "Play", exact: true });
  const [tab] = await Promise.all([context.waitForEvent("page"), play.click()]);
  // The game's start stops and says why on the play tab (boot.ts, `stopped`), with the loader's own sentence.
  const deep = words.replace("{depth}", String(most + 1)).replace("{MAX_TREE_DEPTH}", String(most));
  await expect(tab.locator("#notice")).toHaveText(`The match stopped: the map "test-scene" makes no collision world: ${deep}`);
  // The tool's tab as it was: its line, nothing to undo; Play on again once the tab is closed.
  await expect(page.locator("#status")).toHaveText(OPENED);
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await tab.close();
  await expect(play).toBeEnabled();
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
