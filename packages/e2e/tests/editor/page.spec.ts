// The level tool's page in a built development page (EDITOR_V2.md section 8, L1), served by the zip's small server
// from that page's folder under its unchanged policy (playwright.config.ts): the tool's page runs, with its mark, its
// status line and no error. And the player's page from the same folder asks for none of the tool's files while the
// game runs (PM-0002-46: the built player page loads no file of the tool's).
import { expect, test } from "@playwright/test";
import { needsBuild, running } from "../skeleton/report.ts";

test("the tool's page runs under the zip's server: its mark, its status line, no error", async ({ page }) => {
  needsBuild();
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/editor.html");
  await expect(page.locator("html")).toHaveAttribute("data-tool", "shamble-level-tool");
  await expect(page.locator("#notice")).toBeHidden();
  await expect(page.locator("#status")).toHaveText("The level tool's page runs. The tool itself comes next.");
  expect(errors).toEqual([]);
});

test("the player's page asks for none of the tool's files while the game runs", async ({ page }) => {
  needsBuild();
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await page.goto("/index.html");
  await running(page);
  // The page asked for its own files: the list is the player's, not empty.
  expect(asked).toContain("/content.json");
  expect(asked.filter((name) => name === "/editor.html" || name.startsWith("/editor-assets/"))).toEqual([]);
});
