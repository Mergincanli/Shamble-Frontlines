// The level tool's page in a built development page (EDITOR_V2.md section 8, L1, E2 and E2b), served by the zip's small
// server from that page's folder under its unchanged policy (playwright.config.ts): the tool's page runs, with its
// mark, its bar, the plan view, the 3D view's canvas drawn on (its line, for a renderer that does not start, hidden), the
// inspector on the test scene's bounds, its status line and no error. E2's page: a typed number is one command that undo and redo take back and
// give again, by button and by key; a text that is no number and a number a rule refuses each change nothing and say
// why; Escape puts a number back and Tab takes it. Copy counts as saved only once the text is copied, by the clipboard
// or from the box the page shows when the browser keeps the clipboard closed, and the copied text opens in a fresh page
// with its numbers; New and leaving the page ask first over changes not copied, and content that comes after New and an
// edit, or never comes, leaves that level as it is (security-auditor's SA-E2C-1 on E2), and a snap step being typed as
// it was (plan-snap), Play and his right-click
// menu's item off with Play's own sentence while it never comes (E3), and Gym and Pawn off, their titles in their own
// fixed words, until the content's movement table reads (E4). Check in game: the game's own start
// takes the scene, the line says the level changed since after an edit and holds the verdict again after undo; and a
// refusal that echoes the level's own text, angle brackets and all, is shown as text, with no element made
// (security-auditor's C1 on E2). And the player's page from the same folder asks for none of the tool's files while the
// game runs (PM-0002-46: the built player page loads no file of the tool's), and the commit name it writes on its root
// is the one the tool's corner shows (E2b, the advisor agent's C4).
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { readBundle } from "@shamble/client/map";
import { NOT_JSON } from "../../../editor/src/document/level.ts";
import { PLAY_PATH } from "../../../editor/src/document/play-copy.ts";
import { BEYOND_AIM } from "../../../editor/src/document/rules.ts";
import { CHANGED_SINCE, REFUSED, TAKEN } from "../../../editor/src/page/check.ts";
import { COPIED, COPY_BY_HAND, NEW_OPEN, NO_CONTENT, NO_CONTENT_KEPT, NOT_SAVED, OPENED, REWRITTEN, SCENE_OPEN } from "../../../editor/src/page/files.ts";
import { NOT_A_NUMBER } from "../../../editor/src/page/inspector.ts";
import { needsBuild, running } from "../skeleton/report.ts";

/** The inspector's fields, in their order, and their numbers on the test scene's bounds and on a new level's. */
const FIELDS = ["x", "z", "width", "length", "height", "bottom"] as const;
const SCENE_BOUNDS = ["-32", "-24", "112", "48", "20", "0"];
const NEW_BOUNDS = ["-30", "-30", "60", "60", "20", "0"];

/** The development page's hook to what the views read (main.ts): here, three's renderer counts of the 3D view. */
type Hooked = { readonly __shambleViews?: { read(): { readonly render: Readonly<Record<string, number>> } } };

/** The tool's page opened on the test scene; the errors it logs are kept. */
async function toolPage(page: Page): Promise<string[]> {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/editor.html");
  await expect(page.locator("#status")).toHaveText(SCENE_OPEN);
  return errors;
}

const field = (page: Page, name: (typeof FIELDS)[number]) => page.locator(`.inspector input[name="${name}"]`);
const numbers = (page: Page): Promise<string[]> => Promise.all(FIELDS.map((name) => field(page, name).inputValue()));

/** A number typed into a field and taken with Enter. */
async function typed(page: Page, name: (typeof FIELDS)[number], text: string): Promise<void> {
  await field(page, name).click();
  await field(page, name).fill(text);
  await field(page, name).press("Enter");
}

test("the tool's page runs under the zip's server: its mark, its bar, its views, the inspector on the scene's bounds, no error", async ({ page }) => {
  const errors = await toolPage(page);
  await expect(page.locator("html")).toHaveAttribute("data-tool", "shamble-level-tool");
  await expect(page.locator("#notice")).toBeHidden();
  for (const name of ["Select", "Box", "Ramp", "Spawn", "New", "Gym", "Range", "Open", "Copy", "Check in game", "Pawn", "Play"]) await expect(page.getByRole("button", { name, exact: true })).toBeEnabled();
  // The bar's buttons in their order: Gym after New, Pawn after Check in game (E4), Range after Gym (E5).
  expect(await page.locator("header.bar button").allTextContents()).toEqual(["Select", "Box", "Ramp", "Spawn", "Undo", "Redo", "New", "Gym", "Range", "Open", "Copy", "Check in game", "Pawn", "Play"]);
  await expect(page.getByRole("button", { name: "Pawn", exact: true })).toHaveAttribute("aria-pressed", "false");
  // With Spawn (E3b), Gym and Pawn (E4) and Range (E5) the bar keeps one row at the config's 1280 by 720: 40.6 px high, where a wrapped bar reads 74.2 (TE-E3B-4).
  expect((await page.locator("header.bar").boundingBox())?.height).toBeLessThan(60);
  for (const name of ["Undo", "Redo"]) await expect(page.getByRole("button", { name, exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Select", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Snap step", { exact: true })).toHaveValue("0.5");
  await expect(page.getByLabel("Snap", { exact: true })).toBeChecked();
  for (const name of ["Plan view", "3D view"]) await expect(page.getByLabel(name, { exact: true })).toBeVisible();
  // The 3D view (E2b) has drawn the scene on its canvas, as three's renderer counts it (the development page's hook,
  // main.ts): a render and its draw calls. Its line, which says why when the renderer does not start, stays hidden.
  await expect(page.locator(".scene canvas")).toBeVisible();
  await page.waitForFunction(() => {
    const render = (window as unknown as Hooked).__shambleViews?.read().render;
    return (render?.["calls"] ?? 0) > 0 && (render?.["drawCalls"] ?? 0) > 0;
  });
  await expect(page.locator(".scene-line")).toBeHidden();
  await expect(page.locator(".inspector-title")).toHaveText("The level's bounds");
  expect(await numbers(page)).toEqual(SCENE_BOUNDS);
  expect(errors).toEqual([]);
});

test("a typed number is one step that undo and redo take back and give again; no number, a refused one, Escape and Tab", async ({ page }) => {
  const errors = await toolPage(page);
  const [undo, redo] = [page.getByRole("button", { name: "Undo", exact: true }), page.getByRole("button", { name: "Redo", exact: true })];
  await typed(page, "width", "120");
  expect(await numbers(page)).toEqual(["-32", "-24", "120", "48", "20", "0"]);
  await expect(undo).toBeEnabled();
  await undo.click();
  expect(await field(page, "width").inputValue()).toBe("112");
  await expect(undo).toBeDisabled();
  await redo.click();
  expect(await field(page, "width").inputValue()).toBe("120");
  // The keys, with no box focused: Ctrl+Z, then Ctrl+Shift+Z and Ctrl+Y.
  await page.locator("#status").click();
  await page.keyboard.press("Control+z");
  expect(await field(page, "width").inputValue()).toBe("112");
  await page.keyboard.press("Control+Shift+z");
  expect(await field(page, "width").inputValue()).toBe("120");
  await page.keyboard.press("Control+z");
  await page.keyboard.press("Control+y");
  expect(await field(page, "width").inputValue()).toBe("120");
  // A number past the aim's reach, then a text that is no number: each changes nothing and says why.
  await typed(page, "height", "700");
  await expect(page.locator("#status")).toHaveText(BEYOND_AIM);
  await typed(page, "width", "1,2,3");
  await expect(page.locator("#status")).toHaveText(NOT_A_NUMBER);
  expect(await numbers(page)).toEqual(["-32", "-24", "120", "48", "20", "0"]);
  // Escape puts the number back; Tab takes it.
  await field(page, "length").fill("50");
  await field(page, "length").press("Escape");
  expect(await field(page, "length").inputValue()).toBe("48");
  await field(page, "length").click();
  await field(page, "length").fill("50,5");
  await field(page, "length").press("Tab");
  expect(await numbers(page)).toEqual(["-32", "-24", "120", "50.5", "20", "0"]);
  expect(errors).toEqual([]);
});

test("Copy through the box when the clipboard is closed counts once he copies; by the clipboard at once; the text opens in a fresh page", async ({ browser }) => {
  needsBuild();
  // A browser that keeps the clipboard closed to the page.
  const closed = await browser.newContext();
  const page = await closed.newPage();
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("closed")) } }));
  const errors = await toolPage(page);
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  await typed(page, "width", "120");
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(COPY_BY_HAND);
  // The box and its text area share a name; the text area is the one with the role of a text box.
  const box = page.getByRole("textbox", { name: "The level's text", exact: true });
  await expect(box).toBeVisible();
  const text = await box.inputValue();
  // Not copied yet: New asks, and on No the level stays.
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "New", exact: true }).click();
  expect(asked).toEqual([NOT_SAVED]);
  expect(await field(page, "width").inputValue()).toBe("120");
  // His copy of the whole text from the box: copied, so New no longer asks.
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await box.selectText();
  await box.dispatchEvent("copy");
  await expect(page.locator("#status")).toHaveText(COPIED);
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  expect(asked).toEqual([NOT_SAVED]);
  expect(await numbers(page)).toEqual(NEW_BOUNDS);
  expect(errors).toEqual([]);
  await closed.close();

  // A browser that lets the page write the clipboard: Copy says copied at once, and the clipboard holds the level.
  const open = await browser.newContext();
  await open.grantPermissions(["clipboard-read", "clipboard-write"]);
  const first = await open.newPage();
  const firstErrors = await toolPage(first);
  await typed(first, "width", "120");
  await first.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(first.locator("#status")).toHaveText(COPIED);
  expect(await first.evaluate(() => navigator.clipboard.readText())).toBe(text);
  // The text opens in a fresh page: its numbers come back; a text that is no level is refused and stays in the box.
  const fresh = await open.newPage();
  const freshErrors = await toolPage(fresh);
  await fresh.getByRole("button", { name: "Open", exact: true }).click();
  const paste = fresh.getByRole("textbox", { name: "The level's text to open", exact: true });
  await paste.fill("not a level");
  await fresh.getByRole("button", { name: "Open this text", exact: true }).click();
  await expect(fresh.locator("#status")).toHaveText(NOT_JSON);
  await expect(paste).toHaveValue("not a level");
  await paste.fill(text);
  await fresh.getByRole("button", { name: "Open this text", exact: true }).click();
  await expect(fresh.locator("#status")).toHaveText(OPENED);
  await expect(paste).toBeHidden();
  expect(await numbers(fresh)).toEqual(["-32", "-24", "120", "48", "20", "0"]);
  expect([...firstErrors, ...freshErrors]).toEqual([]);
  await open.close();
});

test("New over changes not copied asks first: on No the level stays, on Yes a new level opens; leaving the page asks too", async ({ page }) => {
  const errors = await toolPage(page);
  const answers = [false, true];
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(`${dialog.type()}: ${dialog.message()}`);
    void (dialog.type() === "confirm" && answers.shift() === true ? dialog.accept() : dialog.dismiss());
  });
  await typed(page, "width", "120");
  await page.getByRole("button", { name: "New", exact: true }).click();
  expect(await field(page, "width").inputValue()).toBe("120");
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  expect(await numbers(page)).toEqual(NEW_BOUNDS);
  // A new level holds no change: New does not ask.
  await page.getByRole("button", { name: "New", exact: true }).click();
  expect(asked).toEqual([`confirm: ${NOT_SAVED}`, `confirm: ${NOT_SAVED}`]);
  // A change not copied, then the page closed: the browser asks, and on No the page stays.
  await typed(page, "height", "25");
  const leaving = page.waitForEvent("dialog");
  await page.close({ runBeforeUnload: true });
  expect((await leaving).type()).toBe("beforeunload");
  await expect(page.locator("#status")).toBeVisible();
  expect(page.isClosed()).toBe(false);
  expect(errors).toEqual([]);
});

/** The game's check of a whole level makes a Worker and loads the game's WebAssembly: a wait longer than expect's own. */
const CHECK_WAIT = { timeout: 30_000 };

test("Check in game: the game takes the scene; after an edit the level has changed since; undo brings the verdict back", async ({ page }) => {
  const errors = await toolPage(page);
  const status = page.locator("#status");
  await page.getByRole("button", { name: "Check in game", exact: true }).click();
  await expect(status).toHaveText(TAKEN, CHECK_WAIT);
  await typed(page, "width", "120");
  await expect(status).toHaveText(CHANGED_SINCE);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(status).toHaveText(TAKEN);
  // The edited level checked again: taken too.
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(status).toHaveText(CHANGED_SINCE);
  await page.getByRole("button", { name: "Check in game", exact: true }).click();
  await expect(status).toHaveText(TAKEN, CHECK_WAIT);
  expect(errors).toEqual([]);
});

/**
 * The tool's page opened with the build's content held back, New pressed and the width typed to 44 before the content's
 * answer, which `answer` then lets through or refuses (security-auditor's SA-E2C-1 on E2). The errors it logs and the
 * questions it asks are kept; no question is answered yes.
 */
async function heldPage(page: Page): Promise<{ errors: string[]; asked: string[]; answer: (how: "release" | "abort") => void }> {
  needsBuild();
  const errors: string[] = [];
  const asked: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => {
    asked.push(`${dialog.type()}: ${dialog.message()}`);
    void dialog.dismiss();
  });
  let answer: (how: "release" | "abort") => void = () => undefined;
  const held = new Promise<"release" | "abort">((done) => {
    answer = done;
  });
  await page.route(/\/content\.json$/, async (route) => ((await held) === "release" ? route.continue() : route.abort()));
  await page.goto("/editor.html");
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.locator("#status")).toHaveText(NEW_OPEN);
  await typed(page, "width", "44");
  return { errors, asked, answer };
}

/** One undo takes the width back to a new level's and leaves nothing to undo, so the level held that one edit; redo gives it again. */
async function oneEditKept(page: Page): Promise<void> {
  expect(await field(page, "width").inputValue()).toBe("44");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  expect(await numbers(page)).toEqual(NEW_BOUNDS);
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  expect(await field(page, "width").inputValue()).toBe("44");
}

test("content that comes after New and an edit keeps that level: its edit and undo stay, the line stays, Check in game judges it (SA-E2C-1)", async ({ page }) => {
  const { errors, asked, answer } = await heldPage(page);
  const status = page.locator("#status");
  const before = (await status.textContent()) ?? "";
  const check = page.getByRole("button", { name: "Check in game", exact: true });
  await expect(check).toBeDisabled();
  // Gym and Pawn wait for the build's movement table, their titles saying so in fixed words (E4), and turn on once it reads.
  const [gym, pawn] = [page.getByRole("button", { name: "Gym", exact: true }), page.getByRole("button", { name: "Pawn", exact: true })];
  for (const waiting of [gym, pawn]) {
    await expect(waiting).toBeDisabled();
    await expect(waiting).toHaveAttribute("title", "The pawn and the gym wait for the build's movement table.");
  }
  // Range needs no table (E5): on while the content is still coming.
  await expect(page.getByRole("button", { name: "Range", exact: true })).toBeEnabled();
  // A snap step being typed as the content comes stays as typed, in the focus, and Enter then takes it (plan-snap §11).
  const step = page.getByLabel("Snap step", { exact: true });
  await step.fill("0.3");
  answer("release");
  // The content has come once Play turns on (the page turns it on as it takes the content, page/tool.ts, in the task in
  // which main.ts hands it over). The line is read before
  // the undo, which turns it to the game check's line.
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeEnabled();
  await expect(step).toHaveValue("0.3");
  await expect(step).toBeFocused();
  await step.press("Enter");
  await expect(step).toHaveValue("0.3");
  await expect(page.getByLabel("Plan view", { exact: true })).toBeFocused();
  expect(await field(page, "width").inputValue()).toBe("44");
  await expect(status).toHaveText(before);
  await expect(check).toBeEnabled();
  await expect(gym).toBeEnabled();
  await expect(pawn).toBeEnabled();
  await oneEditKept(page);
  await check.click();
  await expect(status).toHaveText(TAKEN, CHECK_WAIT);
  expect(asked).toEqual([]);
  expect(errors).toEqual([]);
});

test("content that never comes after New and an edit keeps that level: its edit and undo stay, Check in game, Play and the menu's item stay off, the line says so (SA-E2C-1)", async ({ page }) => {
  const { errors, asked, answer } = await heldPage(page);
  const status = page.locator("#status");
  answer("abort");
  // The failure has come once Play's own line says so (page/tool.ts, in the page's `missing`, which sets it first). The line is
  // read before the undo, which turns it to the game check's line.
  await expect(page.locator("#play-status")).toContainText("did not load");
  expect(await field(page, "width").inputValue()).toBe("44");
  await expect(status).toContainText(NO_CONTENT_KEPT);
  await expect(status).not.toContainText(NO_CONTENT);
  // Play is off, and so is his menu's item, inside the bounds, its line Play's own sentence; nothing starts (E3, C5).
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeDisabled();
  // Gym and Pawn are off too, their titles naming the same problem after their own fixed words (E4).
  const after = (words: string | null): string => (words ?? "").slice((words ?? "").indexOf("off: ") + 5);
  for (const name of ["Gym", "Pawn"]) {
    const off = page.getByRole("button", { name, exact: true });
    await expect(off).toBeDisabled();
    expect(await off.getAttribute("title")).toMatch(/^The build's movement table did not read, so the pawn and the gym stay off: ./);
    expect(after(await off.getAttribute("title"))).toBe(after(await page.locator("#play-status").textContent()));
  }
  // Range needs no table (E5): still on with the content failed.
  await expect(page.getByRole("button", { name: "Range", exact: true })).toBeEnabled();
  const plan = await page.getByLabel("Plan view", { exact: true }).boundingBox();
  if (plan === null) throw new Error("the plan view is not laid out");
  await page.mouse.click(plan.x + plan.width / 2, plan.y + plan.height / 2, { button: "right" });
  const item = page.getByRole("menuitem", { name: "Play from here", exact: true });
  await expect(item).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator(".menu-line")).toHaveText(/^The build's content did not load, so Play stays off: ./);
  expect(await page.locator(".menu-line").textContent()).toBe(await page.locator("#play-status").textContent());
  // [TE-E3-2] Forced: Playwright waits on an item marked off, where his click lands at once. It starts nothing.
  await item.click({ force: true });
  await expect(item).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(item).toBeHidden();
  expect(page.context().pages()).toHaveLength(1);
  await oneEditKept(page);
  await expect(page.getByRole("button", { name: "Check in game", exact: true })).toBeDisabled();
  expect(asked).toEqual([]);
  // The refused request is the one error the browser logs: Chromium names the resource that failed to load.
  expect(errors.filter((text) => !text.startsWith("Failed to load resource"))).toEqual([]);
});

test("a refusal that echoes the level's own text, angle brackets and all, is shown as text and makes no element (C1)", async ({ page }) => {
  const errors = await toolPage(page);
  // The scene with its first shape's id written as markup: the tool opens it, and the game's loader refuses the id,
  // quoting it in its sentence.
  const files = readBundle(readFileSync(path.join(needsBuild(), "content.json")));
  if (!files.ok) throw new Error(files.problem);
  const level = JSON.parse(files.value.get(PLAY_PATH) ?? "") as { shapes: { id: string }[] };
  const [first] = level.shapes;
  if (first === undefined) throw new Error(`${PLAY_PATH} holds no shape`);
  first.id = "<b>x</b>";
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await page.getByRole("textbox", { name: "The level's text to open", exact: true }).fill(JSON.stringify(level));
  await page.getByRole("button", { name: "Open this text", exact: true }).click();
  const status = page.locator("#status");
  await expect(status).toHaveText(REWRITTEN);
  await page.getByRole("button", { name: "Check in game", exact: true }).click();
  await expect(status).toContainText(`${REFUSED}the content is refused: "<b>x</b>" is not an id`, CHECK_WAIT);
  await expect(status).toContainText("at shapes[0].id");
  // Text alone: the line holds one text node, and the page no element the sentence named.
  expect(await status.evaluate((line) => [...line.childNodes].map((node) => node.nodeName))).toEqual(["#text"]);
  await expect(page.locator("#status *, b")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the player's page asks for none of the tool's files while the game runs; its commit name is the tool's corner's (C4)", async ({ page }) => {
  needsBuild();
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await page.goto("/index.html");
  await running(page);
  // The page asked for its own files: the list is the player's, not empty.
  expect(asked).toContain("/content.json");
  expect(asked.filter((name) => name === "/editor.html" || name.startsWith("/editor-assets/"))).toEqual([]);
  // The build's commit name as the player's page writes it on its root (boot.ts) is the name the tool's corner ends
  // with: two bundles of one build, so the corner is checked against a value the tool's page never wrote.
  const commit = await page.locator("html").getAttribute("data-commit");
  expect(commit).toMatch(/^\S+$/);
  await page.goto("/editor.html");
  await expect(page.locator(".readout")).toContainText(" · commit: ");
  expect((await page.locator(".readout").textContent())?.split(" · commit: ")[1]).toBe(commit);
});
