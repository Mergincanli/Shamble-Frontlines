// The economy scene's page in a built development page (Mustafa's paste of 6 December), served by the zip's small
// server from that page's folder under its unchanged policy (playwright.config.ts): the page runs with its mark, its
// notice hidden and a status line that the scene's own Worker moves (the rules' clock and the viewer's money), with no
// error. And the player's page from the same folder asks for none of the scene's files while the game runs (the build
// refuses the scene's code in the player's run: build-checks.mjs, devChunkProblems).
import { expect, test } from "@playwright/test";
import { needsBuild, running } from "../skeleton/report.ts";

/** The status line once the Worker's first view has come: the rules' clock and the viewer's money. */
const STATUS = /^Tick (\d+), wallet (\d+) credits$/;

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
