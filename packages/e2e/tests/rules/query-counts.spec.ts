// The recordings' query counts in the browser's own engine (4B-QUERY-RECORDING; change-set 4c-2, step 7): what each
// committed recording's replay asks of the static world (tree queries, shapes found, sweeps, and none unhandled) is, in this browser's
// WebAssembly, the native replay's own count, which the recordings' manifest holds. So the same queries ran: a replay
// whose hashes agreed by taking another path through the collision code would show here. The test-only module in its
// release profile, as static-world.spec.ts runs it (its dev profile makes the same compare under Node:
// packages/sim-worker/boundary/replay.test.mjs). The players' file has no accessor for the counts and gets none. No
// server hands the module out: this spec answers a made-up address from the module's folder.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { readPlainFile } from "../../../sim-worker/boundary/plain-file.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const recordings = path.join(root, "crates/devtools/recordings");
const ORIGIN = "http://rules.invalid";
const NAMES = ["first-loop", "lane-walk", "walk", "shoot", "reload", "rifle"];

test("each recording's replay asks the static world what the native replay asked, in the browser's WebAssembly", async ({ page }) => {
  await page.route(`${ORIGIN}/**`, (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name === "") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>query counts</title>" });
    if (name === "devtools.js" || name === "devtools_bg.wasm") {
      const contentType = name.endsWith(".js") ? "text/javascript" : "application/wasm";
      return route.fulfill({ contentType, path: path.join(root, ".gate/rules-module/release", name) });
    }
    return route.fulfill({ status: 404, body: "" });
  });
  await page.goto(`${ORIGIN}/`);
  // The module, loaded once and kept on the page.
  await page.evaluate(async () => {
    // Not a name the type checker can follow: the module exists only once the build has made it.
    const address = "/devtools.js";
    const glue = await import(address);
    await glue.default({ module_or_path: "/devtools_bg.wasm" });
    (window as unknown as { __glue: unknown }).__glue = glue;
  });
  /** One recording's counts from the page's module: the bytes go in as numbers, as the replay spec hands its own. */
  const countsOf = (recording: number[], content: number[]): Promise<{ counts: string; tookMs: number }> =>
    page.evaluate((given) => {
      const glue = (window as unknown as { __glue: { replay_counts(recording: Uint8Array, content: Uint8Array): string } }).__glue;
      const started = performance.now();
      const counts = glue.replay_counts(Uint8Array.from(given.recording), Uint8Array.from(given.content));
      return { counts, tookMs: Math.round(performance.now() - started) };
    }, { recording, content });
  // Each recording and its frozen content are read here, only as plain files in a plain folder and never through a
  // link (plain-file.ts), one recording at a time.
  const got = { counts: [] as string[], noRecording: "", tookMs: 0 };
  for (const name of NAMES) {
    const content = [...readPlainFile(recordings, `${name}.content.json`)];
    const one = await countsOf([...readPlainFile(recordings, `${name}.rec`)], content);
    got.counts.push(one.counts);
    got.tookMs += one.tookMs;
    // What is no recording comes back as a reason, never as counts and never as a trap.
    if (got.noRecording === "") got.noRecording = (await countsOf([0, 0, 0, 0, 0], content)).counts;
  }
  // The manifest's line for each recording, found by its start, once: the native replay's counts.
  const manifest = new TextDecoder("utf-8", { fatal: true }).decode(readPlainFile(recordings, "manifest.txt")).split("\n");
  const lines = NAMES.map((name) => manifest.filter((line) => line.startsWith(`${name} counts: `)));
  expect(lines.map((found) => found.length)).toEqual(NAMES.map(() => 1));
  expect(got.counts.map((counts, at) => `${NAMES[at]} counts: ${counts}`)).toEqual(lines.flat());
  for (const counts of got.counts) expect(counts).toMatch(/^queries [1-9]\d* {2}candidates \d+ {2}sweeps \d+ {2}unhandled 0$/);
  // The compare can fail: one count of the manifest changed by one is no longer what this browser counted.
  const changed = (lines[2]?.[0] ?? "").replace(/sweeps (\d+)/, (_, sweeps: string) => `sweeps ${Number(sweeps) + 1}`);
  expect(changed).not.toBe(lines[2]?.[0]);
  expect(`walk counts: ${got.counts[2]}`).not.toBe(changed);
  // The movement recording really asks: it finds shapes and sweeps against them (a recording that met nothing would
  // compare zeros).
  expect(got.counts[2]).toMatch(/candidates [1-9]\d* {2}sweeps [1-9]\d* {2}/);
  expect(got.noRecording).toBe("error: the bytes end inside the recording's header");
  expect(got.tookMs).toBeLessThan(60_000);
  console.log(`the recordings' query counts in ${await page.evaluate(() => navigator.userAgent)}: ${got.counts.join(" | ")} (${got.tookMs} ms)`);
});
