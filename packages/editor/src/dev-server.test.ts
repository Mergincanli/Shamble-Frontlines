// The level tool's dev route (EDITOR_V2.md section 8, L1: `npm run dev -w @shamble/editor`): Vite's dev server with
// the client's one config file, rooted at the tool's folder, serves the tool's page and its module on this computer
// only, and still refuses what lies outside the folders it serves. Each refusal is asked of a file this test makes
// readable first: Vite answers 403 only for a file it can read (a missing one goes on to its next handler), and in CI
// this test runs before any build has written the folders a build makes (toolchain.yml: npm test, then the builds).
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, expect, test } from "vitest";

const tool = fileURLToPath(new URL("..", import.meta.url));
const repository = path.join(tool, "..", "..");
let server: ViteDevServer | undefined;
let address = "";
/** Folders this test made, removed at its end: never a folder that was there before it. */
const made: string[] = [];

beforeAll(async () => {
  server = await (await createServer({ root: tool, configFile: path.join(repository, "packages/client/vite.config.mjs"), logLevel: "silent" })).listen();
  address = server.resolvedUrls?.local[0] ?? "";
});

afterAll(async () => {
  await server?.close();
  for (const folder of made) rmSync(folder, { recursive: true, force: true });
});

/** A readable file of one line in a new folder of its own, made inside `parent`, removed at the end. */
function plant(parent: string): string {
  mkdirSync(parent, { recursive: true });
  const folder = mkdtempSync(path.join(parent, "l1-planted-"));
  made.push(folder);
  const file = path.join(folder, "planted.txt");
  writeFileSync(file, "planted by the level tool's dev-route test\n");
  return file;
}

test("the tool's dev server answers on this computer only, with the tool's page and its module", async () => {
  expect(address).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/$/);
  const page = await fetch(`${address}editor.html`);
  expect([page.status, page.headers.get("content-type")]).toEqual([200, "text/html"]);
  expect(await page.text()).toContain("src/main.ts");
  const entry = await fetch(`${address}src/main.ts`);
  expect([entry.status, entry.headers.get("content-type")]).toEqual([200, "text/javascript"]);
  expect(await entry.text()).toContain('"shamble-level-tool"');
});

test("it refuses a readable file outside its folders: outside the repository, through npm's link, in the content plugin's folder", async () => {
  const at = (file: string): string => `${address}@fs${file}`;
  const cases = [
    // A file outside the repository.
    plant(tmpdir()),
    // The tool's own folder reached through npm's link in node_modules: the link is no folder the server serves.
    path.join(repository, "node_modules/@shamble/editor/package.json"),
    // The folder the content plugin writes its bundle into (vite.config.mjs, build.mjs's DEV_CONTENT_DIR).
    plant(path.join(repository, ".gate/dev-content")),
  ];
  for (const file of cases) expect((await fetch(at(file))).status, file).toBe(403);
  // A control: the same route hands out a file of a folder it serves, the tool's own page by its full path.
  expect((await fetch(at(path.join(tool, "editor.html")))).status).toBe(200);
});
