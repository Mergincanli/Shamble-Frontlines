// The economy scene's page in a built development page (Mustafa's paste of 6 December), served by the zip's small
// server from that page's folder under its unchanged policy (playwright.config.ts): the page runs with its mark, its
// notice hidden and a status line that the scene's own Worker moves (the rules' clock and the viewer's money), with no
// error. The viewer's asks on it, each case on a fresh page, since what one buys stays on the rules' table: at the start
// a buy at the terminal is refused for money, and the refusal's words go once their time has passed; once the money
// covers the menu's price, a buy there shows a money line of that price; the damage lever lowers its building's
// readout by a quarter; a hold of E at a building's core builds a repair bot, whose work brings the readout back to
// full while the bot's own money line still shows. The Worker steps the rules on its own clock, which nothing here
// hurries, so each wait longer than the default says its bound and why. And the player's page from the same folder
// asks for none of the scene's files while the game runs (the build refuses the scene's code in the player's run:
// build-checks.mjs, devChunkProblems).
import { expect, type Locator, type Page, test } from "@playwright/test";
import { needsBuild, running } from "../skeleton/report.ts";

/** The status line once the Worker's first view has come: the rules' clock and the viewer's money. */
const STATUS = /^Tick (\d+), wallet (\d+) credits$/;
/** The buy menu's price line. */
const PRICE = /^Next harvester: (\d+) credits$/;
/** A building's readout: its number, its health, its full health and its repair bots. */
const READOUT = /^Building (\d+): health (\d+) of (\d+), (\d+) repair bots?$/;

test("the scene's page runs under the zip's server: its mark, its notice hidden, a status its Worker moves, no error", async ({ page }) => {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/economy.html");
  await expect(page.locator("html")).toHaveAttribute("data-scene", "shamble-economy-scene");
  await expect(page.locator("#notice")).toBeHidden();
  const status = page.locator("#status");
  await expect(status).toHaveText(STATUS);
  const tick = async (): Promise<number> => Number(STATUS.exec(await status.innerText())?.[1] ?? Number.NaN);
  const first = await tick();
  // A later view shows a later tick: the Worker steps the rules on its own clock.
  await expect.poll(tick).toBeGreaterThan(first);
  expect(errors).toEqual([]);
});

/** A fresh scene page once the Worker's first view is on it, and the errors it logs. */
async function opened(page: Page): Promise<string[]> {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/economy.html");
  await expect(page.locator("#status")).toHaveText(STATUS);
  return errors;
}

/** The number that `pattern`'s group `group` catches in a line, read once. */
async function read(line: Locator, pattern: RegExp, group: number): Promise<number> {
  return Number(pattern.exec(await line.innerText())?.[group] ?? Number.NaN);
}

/** A building's health after one pull of the damage lever: a quarter of full health off, rounded up, worked out here
 * and not taken from the scene's code, so that a change to the lever's amount fails this spec. */
function damaged(full: number): number {
  return full - Math.ceil(full / 4);
}

test("at the start the viewer's money buys no harvester: a buy at the terminal shows the rules' refusal for money", async ({ page }) => {
  const errors = await opened(page);
  await page.getByRole("button", { name: "Stand at the buy terminal" }).click();
  await expect(page.locator("#price")).toHaveText(PRICE);
  await page.getByRole("button", { name: "Buy a harvester" }).click();
  await expect(page.locator("#buy-refusal")).toHaveText("Refused: not enough credits.");
  await expect(page.locator("#moves li").filter({ hasText: "a harvester bought" })).toHaveCount(0);
  // The words go once they have stood 3 s of the rules' ticks (bridge-host.ts, REFUSAL_MS): the bound is several times
  // that, for a slower machine, whose Worker's clock only stretches the 3 s.
  await expect(page.locator("#buy-refusal")).toHaveText("", { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test("once the viewer's money covers the menu's price, a buy at the terminal shows a money line of that price", async ({ page }) => {
  const errors = await opened(page);
  await page.getByRole("button", { name: "Stand at the buy terminal" }).click();
  const price = page.locator("#price");
  await expect(price).toHaveText(PRICE);
  const shown = await read(price, PRICE, 1);
  // The start credits cover no harvester: the money reaches the price only through the free harvester's runs, on the
  // Worker's own clock. The bound is about twice a run's wait here (the report gives the figure), for a slower
  // machine, and stays under the test's own limit (playwright.config.ts). Until the viewer buys, the money only rises
  // and the price stays, so the two reads cannot disagree about the moment.
  await expect.poll(async () => (await read(page.locator("#status"), STATUS, 2)) >= shown, { timeout: 75_000 }).toBe(true);
  await page.getByRole("button", { name: "Buy a harvester" }).click();
  await expect(page.locator("#moves").getByText(`-${shown} credits, a harvester bought`, { exact: true })).toBeVisible();
  await expect(page.locator("#buy-refusal")).toHaveText("");
  // The menu now shows the next harvester's price, a higher one.
  await expect.poll(() => read(price, PRICE, 1)).toBeGreaterThan(shown);
  expect(errors).toEqual([]);
});

test("the damage lever lowers its building's readout by a quarter of full health, and no other building's", async ({ page }) => {
  const errors = await opened(page);
  const rows = page.locator("#buildings span");
  await expect(rows.first()).toHaveText(READOUT);
  const full = await read(rows.first(), READOUT, 3);
  const count = await rows.count();
  expect(count).toBeGreaterThan(1);
  const readouts = (hit: number) =>
    Array.from({ length: count }, (_, at) => `Building ${at + 1}: health ${at + 1 === hit ? damaged(full) : full} of ${full}, 0 repair bots`);
  await expect(rows).toHaveText(readouts(0));
  await page.getByRole("button", { name: "Damage building 2" }).click();
  await expect(rows).toHaveText(readouts(2));
  expect(errors).toEqual([]);
});

test("a hold of E at a building's core builds a repair bot there, whose work brings the readout back to full", async ({ page }) => {
  const errors = await opened(page);
  const row = page.locator("#buildings span").first();
  await expect(row).toHaveText(READOUT);
  const full = await read(row, READOUT, 3);
  await page.getByRole("button", { name: "Damage building 1" }).click();
  await expect(row).toHaveText(`Building 1: health ${damaged(full)} of ${full}, 0 repair bots`);
  const price = Number(/ for (\d+) credits\.$/.exec(await page.locator("#hold").innerText())?.[1] ?? Number.NaN);
  expect(price).toBeGreaterThan(0);
  const core = page.getByRole("button", { name: "Stand at building 1's core" });
  await core.click();
  // A view after the stand, so the hold starts at the core (the rules hear a hold only there).
  await expect(core).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.down("KeyE");
  // The bot takes the table's hold time to build, then the bench's repairs bring the building back: each bound is
  // several times what it took here (the report gives the figures), for a slower machine.
  await expect(row).toHaveText(/, 1 repair bot$/, { timeout: 20_000 });
  await page.keyboard.up("KeyE");
  await expect(row).toHaveText(`Building 1: health ${full} of ${full}, 1 repair bot`, { timeout: 20_000 });
  await expect(page.locator("#hold-refusal")).toHaveText("");
  // The bot's own money line outlasts the repair it paid for: its shares, one each healing tick, join into one line.
  await expect(page.locator("#moves").getByText(`-${price} credits, a repair bot bought`, { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the player's page from the same folder asks for none of the scene's files while the game runs", async ({ page }) => {
  needsBuild();
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await page.goto("/index.html");
  await running(page);
  // The list is the player's and not empty: the page's own files and its Worker's (the players' WebAssembly, which only
  // the Worker asks for), so the check below reads the Worker's requests too.
  expect(asked).toContain("/content.json");
  expect(asked).toContainEqual(expect.stringMatching(/^\/assets\/sim_wasm_bg-[^/]+\.wasm$/));
  expect(asked.filter((name) => name === "/economy.html" || name.startsWith("/economy-assets/"))).toEqual([]);
});
