// The build and dev-server settings of the player's page (ADR 0002 parts 2 and 5); since L1 also of the level tool's
// run in a development build and of its dev route (EDITOR_V2.md section 8): one config file, two runs (part 11).
import { closeSync, constants, fstatSync, mkdirSync, openSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { contentQueue, runInto } from "./scripts/content-queue.mjs";

const folder = (relative) => fileURLToPath(new URL(relative, import.meta.url));

/** What the development server answers for `/content.json` when the content tool refused or anything failed. */
const CONTENT_REFUSED = "the content tool refused the content: its words are in the dev server's output\n";

/**
 * The development server's content (engine-architect's block 1.9): `/content.json`, and a word to the page when a file
 * under `content/` is saved. A built page carries the bundle beside it; the development server serves the sources, and
 * would answer the address with the page itself. So on each request the build's own content tool writes the bundle
 * (scripts/build.mjs, `tryContentBundle`: the same cargo call, environment and target folder as a build, so after a
 * build it compiles nothing) into the build's fixed folder for it, outside every folder a server serves, and the file
 * is handed out whole. `apply: "serve"` keeps it out of every build, and Vite calls `configureServer` for the
 * development server alone: the preview server serves a built folder and its own bundle.
 *
 * A save runs the same tool once more, and the page is told whether the content was taken, or the tool's words on the
 * file, line and field (`shamble:content`). The readout shows it (src/app/content-watch.ts), so only in a page with
 * the development tools: start the server with `VITE_SHAMBLE_DEVTOOLS=1` in its environment. Nothing goes to the
 * running match: it plays on with the content it began with, and the page's next load asks for the new one. A saved map
 * takes about a second longer than the rest: the tool's crate holds the test scene for its own checks, so cargo builds
 * it again. `run` is the tool, or a test's own.
 */
export const contentPlugin = (run = runContentTool) => ({
  name: "shamble-dev-content",
  apply: "serve",
  configureServer(server) {
    const content = folder("../../content");
    const queue = contentQueue(run, (saved) => server.ws.send("shamble:content", saved));
    server.watcher.add(content);
    server.watcher.on("all", (_event, file) => {
      if (file.startsWith(content + path.sep)) queue.saved();
    });
    server.httpServer?.once("close", queue.close);
    // Added here, not in a returned function, so it runs before Vite's own handlers and their page-for-any-address.
    server.middlewares.use((request, response, next) => {
      if (request.method !== "GET" || pathOf(request.url) !== "/content.json") {
        next();
        return;
      }
      // A page of another site open in the developer's browser could ask for this address, and each ask starts
      // the content tool: a browser says where an ask comes from, so only the page's own asks, and one typed into
      // the address bar, are served (a tool with no such header, as the browser tests' own requests, still is).
      const from = request.headers["sec-fetch-site"];
      if (from !== undefined && from !== "same-origin" && from !== "none") {
        response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff" });
        response.end(CROSS_SITE);
        return;
      }
      serveContent(response, queue).catch(() => undefined);
    });
  },
});

/** What the development server answers another site's ask for `/content.json`. */
const CROSS_SITE = "the content is served to this page alone\n";

/** A request's path, or nothing for an address that does not read as one (`//`): Vite's own handlers take those. */
function pathOf(url) {
  try {
    return new URL(url ?? "/", "http://127.0.0.1").pathname;
  } catch {
    return undefined;
  }
}

/** One run of the content tool, and the bundle it wrote. */
async function runContentTool() {
  const { DEV_CONTENT_DIR, tryContentBundle } = await import(new URL("./scripts/build.mjs", import.meta.url).href);
  mkdirSync(DEV_CONTENT_DIR, { recursive: true });
  const answer = await runInto(DEV_CONTENT_DIR, tryContentBundle);
  if (!answer.ok) return answer;
  // The one plain file the tool wrote, never through a link.
  const handle = openSync(path.join(DEV_CONTENT_DIR, "content.json"), constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    if (!fstatSync(handle).isFile()) throw new Error("content.json is not a plain file");
    return { ...answer, bytes: readFileSync(handle) };
  } finally {
    closeSync(handle);
  }
}

async function serveContent(response, queue) {
  const { ok, bytes } = await queue.ask();
  const nosniff = { "X-Content-Type-Options": "nosniff" };
  // The tool's own words went to this server's output already (the queue); the answer is the fixed sentence.
  response.writeHead(ok ? 200 : 500, { "Content-Type": ok ? "application/json" : "text/plain; charset=utf-8", ...nosniff });
  response.end(ok ? bytes : CONTENT_REFUSED);
}

// The isolation flag (ADR 0002 part 5): cross-origin isolation only when a profiling run asks for it, and only on
// the dev and preview servers. Both headers, or neither.
const isolation =
  process.env["SHAMBLE_ISOLATION"] === "1"
    ? { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp" }
    : {};

export default defineConfig({
  // Relative addresses, so the built page works from any folder a server serves.
  base: "./",
  // The build's two constants, written into the code as literals (scripts/build.mjs sets the two variables). A
  // literal `false` lets the bundler cut the development-only code out of a production build.
  define: {
    __SHAMBLE_DEVTOOLS__: JSON.stringify(process.env["VITE_SHAMBLE_DEVTOOLS"] === "1"),
    __SHAMBLE_COMMIT__: JSON.stringify(process.env["VITE_SHAMBLE_COMMIT"] ?? "unknown"),
  },
  build: {
    // No file is ever inlined: the Wasm and the Worker load as files, never from data: URLs (CSP-ready).
    assetsInlineLimit: 0,
  },
  // A module Worker (Vite's default would be a classic script).
  worker: { format: "es" },
  plugins: [contentPlugin()],
  // Both servers answer on this computer only, never on the network (the dependency answer's condition), and the
  // dev server serves only the folders the page loads from, not the whole repository: its own, of the Worker's
  // package the sources and the players' Wasm, the shared types, and the one library. Not node_modules as a whole:
  // npm links every package of this repository into it, the Worker's whole folder among them. The test-only module
  // is built outside all of these (.gate/rules-module). And the level tool's own folder, for its dev route (`npm run
  // dev -w @shamble/editor` starts this server with this file, rooted there: EDITOR_V2.md section 8, L1). The rule
  // for that folder: only the tool's own repository text (its page, sources, tests and settings), never a built or
  // secret file; Vite's own cache (node_modules/.vite) appears in it once a server or a test runs rooted there, as it
  // does in this folder.
  server: {
    host: "127.0.0.1",
    // No page of another local server may read this one, nor join its socket; and no link in a watched folder is followed.
    cors: false,
    watch: { followSymlinks: false },
    headers: isolation,
    fs: {
      allow: [
        folder("."),
        folder("../sim-worker/src"),
        folder("../sim-worker/pkg"),
        folder("../types"),
        folder("../../node_modules/three"),
        folder("../editor"),
      ],
    },
  },
  preview: { host: "127.0.0.1", headers: isolation },
});
