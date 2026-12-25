// The build script's checks, each a small function with no side effect beyond reading the file it is given, so
// each is tested without a build (build-checks.test.mjs). The build itself (scripts/build.mjs) calls them.

import { createHash } from "node:crypto";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";

/** No served file may reach 25 MiB (PM-0002-29's gated clause; a static host's per-file limit). */
export const MAX_SERVED_BYTES = 26_214_400;

/**
 * The version of the `wasm-bindgen` crate that `Cargo.lock` records. The command-line tool that writes the glue
 * must be exactly this version (PM-0002-18; ADR 0002 part 2).
 */
export function lockedWasmBindgenVersion(lockText) {
  const versions = [];
  for (const block of lockText.split(/^\[\[package\]\]$/m).slice(1)) {
    if (/^name = "wasm-bindgen"$/m.test(block)) {
      const version = /^version = "([^"]+)"$/m.exec(block);
      if (version === null) throw new Error("Cargo.lock: the wasm-bindgen entry has no version line");
      versions.push(version[1]);
    }
  }
  if (versions.length !== 1) {
    throw new Error(`Cargo.lock: expected exactly one wasm-bindgen entry, found ${versions.length}`);
  }
  return versions[0];
}

/**
 * Compares what the tool printed for `--version` with the version in `Cargo.lock`. Throws, with both versions in
 * the message, unless they are equal; the build then stops before any binding is written.
 */
export function checkCli(versionOutput, locked) {
  const printed = /^wasm-bindgen (\d+\.\d+\.\d+)$/.exec(versionOutput.trim());
  if (printed === null) {
    throw new Error(`the wasm-bindgen tool printed no version this script can read: ${JSON.stringify(versionOutput)}`);
  }
  if (printed[1] !== locked) {
    throw new Error(
      `the wasm-bindgen tool is version ${printed[1]}, and Cargo.lock records the library at ${locked}: ` +
        "the two must be equal, so no binding is written",
    );
  }
}

/**
 * Checks the tool's file before it is run at all, `--version` included: a plain file (no link) of the recorded size
 * and sha256. The tool is a program from the internet that no lockfile covers, and anything that runs as this user
 * could have replaced it since it was checked. Throws when the expected values are missing: the build never runs a
 * tool it cannot compare.
 */
export function checkCliFile(file, expectedSha256, expectedSize) {
  if (typeof expectedSha256 !== "string" || !/^[0-9a-f]{64}$/.test(expectedSha256)) {
    throw new Error("the wasm-bindgen tool's expected sha256 is not given (64 hex digits): the tool is not run");
  }
  if (!Number.isInteger(expectedSize) || expectedSize < 1) {
    throw new Error("the wasm-bindgen tool's expected size is not given: the tool is not run");
  }
  const info = lstatSync(file);
  if (!info.isFile()) throw new Error(`the wasm-bindgen tool at ${file} is not a plain file: it is not run`);
  if (info.size !== expectedSize) {
    throw new Error(`the wasm-bindgen tool at ${file} is ${info.size} bytes, not the recorded ${expectedSize}: it is not run`);
  }
  const found = createHash("sha256").update(readFileSync(file)).digest("hex");
  if (found !== expectedSha256) {
    throw new Error(`the wasm-bindgen tool at ${file} has sha256 ${found}, not the recorded one: it is not run`);
  }
}

/**
 * One row per file: its size raw, with gzip at level 9 and with Brotli at quality 11 (PM-0002-29's settings).
 * @param {{ name: string, bytes: Uint8Array }[]} files
 */
export function sizeTable(files) {
  return files.map(({ name, bytes }) => ({
    name,
    raw: bytes.length,
    gzip: gzipSync(bytes, { level: 9 }).length,
    brotli: brotliCompressSync(bytes, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: bytes.length },
    }).length,
  }));
}

/** The rows of a size table whose file reaches the limit for a served file. */
export function tooLarge(rows) {
  return rows.filter((row) => row.raw >= MAX_SERVED_BYTES);
}

/** The size table as text, for the build's output and the report. */
export function formatSizeTable(rows) {
  const width = Math.max(4, ...rows.map((row) => row.name.length));
  const line = (name, raw, gzip, brotli) =>
    `${name.padEnd(width)}  ${String(raw).padStart(10)}  ${String(gzip).padStart(10)}  ${String(brotli).padStart(10)}`;
  return [line("file", "raw", "gzip -9", "brotli 11"), ...rows.map((row) => line(row.name, row.raw, row.gzip, row.brotli))].join(
    "\n",
  );
}

/** A page's endings, in any case: a browser runs the scripts and styles in each (#104's security-auditor N4). */
const PAGE_ENDING = /\.(html?|xhtml|svg)$/i;

/**
 * What in a built page would stop a strict content security policy (ADR 0002 part 7: "the built HTML holds no
 * inline script or style, and the Worker and the Wasm load as files, never from `blob:` or `data:` URLs"). It
 * stands in for the gate's check (G8) until the gate v2 has one. Returns one line per problem.
 * @param {{ name: string, bytes: Uint8Array }[]} files
 */
export function cspProblems(files) {
  const problems = [];
  for (const { name, bytes } of files) {
    if (!PAGE_ENDING.test(name) && !/\.(js|css)$/i.test(name)) continue;
    const text = Buffer.from(bytes).toString("utf8");
    if (PAGE_ENDING.test(name)) {
      if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(text)) problems.push(`${name}: an inline script`);
      if (/<style[\s>]/i.test(text)) problems.push(`${name}: an inline style element`);
      if (/<[^>]+\sstyle\s*=/i.test(text)) problems.push(`${name}: a style attribute`);
      if (/<[^>]+\son[a-z]+\s*=/i.test(text)) problems.push(`${name}: an inline event handler`);
    }
    if (/data:(application\/wasm|text\/javascript|application\/javascript)/i.test(text)) {
      problems.push(`${name}: a script or the Wasm in a data: URL`);
    }
    if (/\.js$/i.test(name)) {
      // None of these is in the page today; each would need a looser policy than the one serve.mjs sends.
      for (const [what, pattern] of [["eval", /\beval\(/], ["new Function", /\bnew Function\(/], ["a blob: URL", /createObjectURL|blob:/]]) {
        if (pattern.test(text)) problems.push(`${name}: ${what}`);
      }
    }
  }
  return problems;
}

/**
 * Every file of a folder, as paths from it with forward slashes, in a fixed order. It throws when the folder holds
 * anything but plain files and plain folders: a link would be read through to whatever it names (so a link put into
 * the built page's folder would hand a file of this machine to the checks, and to a server, under another name), and
 * a pipe or a device is no file at all. The build lists the built page with it, and the sources the scan below reads.
 * @param {string} folder
 * @returns {string[]}
 */
export function plainFilesOf(folder, prefix = "") {
  return readdirSync(folder, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((entry) => {
      const name = `${prefix}${entry.name}`;
      if (entry.isDirectory()) return plainFilesOf(path.join(folder, entry.name), `${name}/`);
      if (!entry.isFile()) throw new Error(`${path.join(folder, entry.name)} is no plain file (a link, a pipe or a device): nothing is read through it`);
      return [name];
    });
}

/**
 * What the page's and the Worker's sources may not hold: each of these turns a text into markup or into code. The
 * page shows text that is not ours (a refused content file's sentence echoes the file's own bytes) and shows it as
 * text, through `textContent`; CLAUDE.md's rule ("dynamic or player-provided text: `textContent`, never
 * `innerHTML`") is held here by a scan, comments and strings included, so a slip stops the build. It is a tripwire
 * and no proof: a name put together from pieces passes it, and the review holds that. The built scripts are read
 * for `eval` and `new Function` once more by `cspProblems`. A dynamic import is taken only with its address written
 * out as a plain text in quotes: an address that is data could load anything.
 */
export const MARKUP_SINKS = [
  ["innerHTML", /innerHTML/i],
  ["outerHTML", /outerHTML/i],
  ["insertAdjacentHTML", /insertAdjacentHTML/i],
  ["createContextualFragment", /createContextualFragment/i],
  ["document.write", /\bdocument\s*\.\s*write(ln)?\b/],
  ["DOMParser", /\bDOMParser\b|\bparseFromString\b/],
  ["setHTML", /\b(setHTML|setHTMLUnsafe|parseHTML|parseHTMLUnsafe)\b/],
  ["srcdoc", /srcdoc/i],
  ["a javascript: address", /javascript:/i],
  ["eval", /\beval\s*\(/],
  ["new Function", /\bnew\s+Function\b/],
  ["a dynamic import whose address is not a plain text in quotes", /\bimport\s*\(\s*(?!["'][^"'`$]*["']\s*\))/],
];

/**
 * One line for every source that holds one of `MARKUP_SINKS`, and one line when no source was given (a scan of
 * nothing would pass anything).
 * @param {{ name: string, text: string }[]} sources
 */
export function markupSinkProblems(sources) {
  if (sources.length === 0) return ["no source was given to the scan for markup sinks"];
  return sources.flatMap(({ name, text }) =>
    MARKUP_SINKS.filter(([, pattern]) => pattern.test(text)).map(([what]) => `${name}: ${what} (text is shown as text: MARKUP_SINKS in build-checks.mjs)`),
  );
}

/**
 * The folders whose every file the scan for markup sinks reads: the page's sources, the Worker's, the level tool's
 * (EDITOR_V2.md section 8, L1: the tool shows a level's own text, and holds the same rule), and the economy scene's
 * (its page and its Worker: text is shown as text there too).
 */
export const SCANNED_SOURCES = ["packages/client/src", "packages/sim-worker/src", "packages/editor/src", "packages/economy-scene/src"];

/**
 * The sources the scan reads: every file under each folder, by `plainFilesOf` (so through no link), as text.
 * @param {string} root the folder the names are told from
 * @param {string[]} folders paths from `root`
 */
export function sourceTexts(root, folders) {
  return folders.flatMap((folder) =>
    plainFilesOf(path.join(root, folder)).map((name) => ({ name: `${folder}/${name}`, text: readFileSync(path.join(root, folder, name), "utf8") })),
  );
}

/**
 * Text that only the development readout, its report and the tests' hooks hold: among them the scene's hook, the
 * development inventory's own sentence (render/inventory.ts, `INVENTORY_UNKNOWN`)
 * and the camera panel's element (app/boot.ts) with two sentences of the schema it reads its limits from
 * (camera/panel.ts); and the paced replay's two: the address its files are fetched from (app/boot.ts, the page's
 * side) and the recording reader's first refusal (sim-worker's recording.ts, the Worker's side: with it the list also
 * shows that the build's constant reaches the Worker's bundle). Never the words "replay" or "replay-done" alone:
 * the message guards name them in every build.
 */
export const DEV_MARKERS = [
  "Copy report",
  "__shambleReport",
  "ticks while hidden",
  "first page: report",
  "key-diagram",
  "__shambleScene",
  "the scene inventory met an object it does not know",
  "camera-panel",
  // Two sentences of the camera kind's schema, which the panel's chunk holds as text: no shipped build carries a
  // word of a schema (crates/content/src/schema.rs writes them). Both are free of quote marks, so they read the
  // same however the build quotes the text around them.
  "The version of the camera format the file is written in.",
  "How far behind the soldier the camera stands, along the ground, in metres.",
  "replay/lane-walk",
  "the bytes do not start with SHMBLREC",
  // The gun panel's ask in the Worker (sim-worker's host.ts), the call itself and its refusal: a players' Worker asks
  // the simulation for no other gun. Then the panel's element (app/boot.ts), a sentence of the weapon kind's schema
  // its chunk reads, and the readout's mark.
  ".tune_gun(",
  "no gun the match can play has these numbers",
  "gun-panel",
  "The time between two shots while the trigger is held, in seconds.",
  "tuned live",
  // The readout's line after a content file was saved (app/content-watch.ts).
  "content saved and taken",
];

/**
 * The one chunk the build made from the Worker's own source module, by the name the build gave it. `chunks` is what
 * the Worker's bundle holds (Rollup's output: `fileName`, `isEntry`, `facadeModuleId`); `workerSource` is the
 * absolute path of the Worker's entry module. Throws unless exactly one entry chunk comes from that module: the
 * check below must know the Worker's chunk from the build, never guess it from a file name.
 * @param {{ fileName: string, isEntry?: boolean, facadeModuleId?: string | null }[]} chunks
 */
export function workerEntryChunk(chunks, workerSource) {
  const source = workerSource.replaceAll("\\", "/");
  const entries = chunks
    .filter((chunk) => chunk.isEntry === true && (chunk.facadeModuleId ?? "").split("?", 1)[0].replaceAll("\\", "/") === source)
    .map((chunk) => chunk.fileName);
  if (entries.length !== 1) {
    throw new Error(`the build made ${entries.length} entry chunks from the Worker's source (${workerSource}), not exactly one`);
  }
  return entries[0];
}

/**
 * The glue rule of one run's files, one line per breach: the Wasm's glue is in that run's Worker chunk and in no
 * other script of the run, and no other script names WebAssembly (the page never touches the Wasm). `workerEntry` is
 * the run's Worker chunk as `workerEntryChunk` named it: every other script is the page's, whatever its file is called.
 * Without that chunk among the scripts nothing can be told apart, and that line alone is the answer.
 * @param {{ name: string, bytes: Uint8Array }[]} files
 * @param {string} workerEntry
 */
export function glueProblems(files, workerEntry) {
  const scripts = files.filter(({ name }) => /\.js$/i.test(name)).map(({ name, bytes }) => ({ name, text: Buffer.from(bytes).toString("utf8") }));
  if (typeof workerEntry !== "string" || !scripts.some(({ name }) => name === workerEntry)) {
    return [`the Worker's chunk (${String(workerEntry)}) is not among the built scripts: the glue check cannot tell the page's code from the Worker's`];
  }
  const page = scripts.filter(({ name }) => name !== workerEntry);
  return [
    ...page.filter(({ text }) => /__wbindgen|__wbg_/.test(text)).map(({ name }) => `${name}: the Wasm's glue outside the Worker's chunk`),
    // The page never touches WebAssembly (PM-0002-2): its chunks do not even name it, wherever a call would sit.
    ...page.filter(({ text }) => text.includes("WebAssembly")).map(({ name }) => `${name}: the page's code names WebAssembly`),
  ];
}

/**
 * Two rules of the player's run (the build hands it that run's files: `filesByRun`), one line per breach. The glue
 * rule (`glueProblems`); and a production build holds none of the development-only code, while a development build
 * holds all of it (so the markers themselves are known to be right), read from the player's files alone: the tool's
 * copy of the game holds the markers too, and must not stand in for the player's.
 * @param {{ name: string, bytes: Uint8Array }[]} files
 * @param {boolean} production
 * @param {string} workerEntry
 */
export function bundleProblems(files, production, workerEntry) {
  const problems = glueProblems(files, workerEntry);
  if (!files.some(({ name }) => name === workerEntry && /\.js$/i.test(name))) return problems;
  const scripts = files.filter(({ name }) => /\.js$/i.test(name)).map(({ name, bytes }) => ({ name, text: Buffer.from(bytes).toString("utf8") }));
  // The development-only text is looked for in the styles too: a rule for the readout or the key diagram in a
  // production page's stylesheet is development code shipped (3B-CSS-PROD).
  const styles = files.filter(({ name }) => /\.css$/i.test(name)).map(({ name, bytes }) => ({ name, text: Buffer.from(bytes).toString("utf8") }));
  for (const marker of DEV_MARKERS) {
    const found = [...scripts, ...styles].filter(({ text }) => text.includes(marker)).map(({ name }) => name);
    if (production && found.length > 0) problems.push(`${found.join(", ")}: development code in a production build (${JSON.stringify(marker)})`);
    if (!production && found.length === 0) problems.push(`a development build without ${JSON.stringify(marker)}: the marker list is out of date`);
  }
  return problems;
}

/**
 * The only WebAssembly a built page may hold is the players' own. One line for every file among `files` that is a
 * WebAssembly module (by its name's ending or by its first four bytes) and is not byte for byte `expected`, the
 * file the Worker's bindings were just written for; and one line when there is none at all. The test-only module
 * is built beside the players' Wasm: this keeps it, and anything else, out of what a server hands out. A run whose
 * Worker loads another module (the economy scene's, its bridge) is held to that module by name: `whose`.
 * @param {{ name: string, bytes: Uint8Array }[]} files
 * @param {Uint8Array} expected
 * @param {string} [whose]
 */
export function wasmProblems(files, expected, whose = "the players'") {
  const magic = Buffer.from([0x00, 0x61, 0x73, 0x6d]);
  const modules = files.filter(({ name, bytes }) => /\.wasm$/i.test(name) || Buffer.from(bytes.subarray(0, 4)).equals(magic));
  const others = modules.filter(({ bytes }) => !Buffer.from(bytes).equals(Buffer.from(expected)));
  return [
    ...others.map(({ name }) => `${name}: a WebAssembly file that is not ${whose} own`),
    ...(modules.length === others.length ? [`no file is ${whose} WebAssembly: the Worker would have nothing to load`] : []),
  ];
}

/**
 * The paced replay's three files in a development build's page (change-set 4c-2, step 6b): the committed lane
 * recording, the frozen content it ran on and its hashes file, copied from `crates/devtools/recordings/`.
 */
export const REPLAY_FILES = ["replay/lane-walk.content.json", "replay/lane-walk.hashes", "replay/lane-walk.rec"];

/**
 * The replay's files belong to a development build and to no other. One line for each of the three a development
 * build lacks (its "Replay lane-walk" button would fetch nothing); and, in a production build, one line for every
 * file in a `replay/` folder, every file named as a recording or a hashes file, and every file that starts as one
 * does, whatever it is called (as the WebAssembly check judges by a file's first bytes).
 * @param {{ name: string, bytes: Uint8Array }[]} files
 * @param {boolean} production
 */
export function replayProblems(files, production) {
  if (!production) {
    return REPLAY_FILES.filter((name) => !files.some((file) => file.name === name)).map((name) => `${name}: a development build without this file of the replay`);
  }
  const starts = (bytes, text) => Buffer.from(bytes.subarray(0, text.length)).equals(Buffer.from(text, "latin1"));
  return files
    .filter(({ name, bytes }) => name.startsWith("replay/") || /\.(rec|hashes)$/i.test(name) || starts(bytes, "SHMBLREC") || starts(bytes, "shamble-hashes "))
    .map(({ name }) => `${name}: a recording, a hashes file or the replay's folder in a production build`);
}

/** The content bundle's name in a built page: the page fetches it from beside its own `index.html`. */
export const CONTENT_FILE = "content.json";
/**
 * The most bytes the content bundle may hold: the game's loader's own cap (`MAX_BUNDLE_BYTES` in
 * `crates/content/src/bundle.rs`; `build-checks.test.mjs` reads that line and holds the two equal).
 */
export const MAX_CONTENT_BYTES = 8 * 1024 * 1024;

/**
 * The content a built page carries (the sheet's row 9): the build writes `content.json` beside `index.html` with the
 * content tool, which writes nothing the game's own loader did not take, file by file and as a whole. A page folder
 * without it is refused, and so is one whose bundle the loader would refuse for its size alone. One line per problem.
 * @param {{ name: string, bytes: Uint8Array }[]} files
 */
export function contentProblems(files) {
  const bundle = files.find(({ name }) => name === CONTENT_FILE);
  if (bundle === undefined) return [`${CONTENT_FILE}: the page holds no content bundle`];
  if (bundle.bytes.length > MAX_CONTENT_BYTES) return [`${CONTENT_FILE}: ${bundle.bytes.length} bytes, more than the ${MAX_CONTENT_BYTES} the loader takes`];
  return [];
}

// The level tool's page (EDITOR_V2.md section 8, L1). A development build makes a second Vite run after the player's,
// from the same config file, rooted at packages/editor: it writes the tool's page beside `index.html` and its scripts
// and styles into a folder of their own (since L2 with the game's start for its play tab: a Worker chunk and the
// players' WebAssembly of its own). A production build makes no such run. The three checks below hold that, and
// `builtPageProblems` holds the rules each run keeps apart. The economy scene's page (Mustafa's paste of 6 December)
// is a third run of the same kind, rooted at packages/economy-scene, with a Worker and a WebAssembly file of its own
// (its bridge's). `DEV_PAGES` lists every such page; the checks read each by its entry, so one more page is one
// more entry there and in build.mjs's list of runs. The look test's page (EARLY-LOOK (a); lane 2's page, rooted at
// packages/client/src/look-page) is a fourth run, the first with no Worker and no WebAssembly: its run is held to the
// stricter rule (`noWasmProblems`) in place of the glue and Wasm rules.

/** The tool's page in a development build, beside the player's `index.html` (Vite names it by its path under the run's root). */
export const EDITOR_PAGE = "editor.html";
/** The folder the tool's run writes its scripts and styles into, apart from the player's `assets/`. */
export const EDITOR_ASSETS = "editor-assets";
/**
 * The tool's mark: packages/editor/src/main.ts sets it on the tool's page (build-checks.test.mjs reads that line and
 * holds the two equal), so a built script that holds it holds the tool's code.
 */
export const TOOL_MARK = "shamble-level-tool";
/** The economy scene's page in a development build, beside the player's `index.html`. */
export const SCENE_PAGE = "economy.html";
/** The folder the scene's run writes its scripts, its Worker and its bridge's WebAssembly into. */
export const SCENE_ASSETS = "economy-assets";
/**
 * The scene's mark: packages/economy-scene/src/main.ts sets it on the scene's page (build-checks.test.mjs reads that
 * line and holds the two equal), so a built script that holds it holds the scene's code.
 */
export const SCENE_MARK = "shamble-economy-scene";
/** The look test's page in a development build, beside the player's `index.html`. */
export const LOOK_PAGE = "look.html";
/** The folder the look test's run writes its scripts into: no Worker's chunk and no WebAssembly among them. */
export const LOOK_ASSETS = "look-assets";
/**
 * The look test's mark: packages/client/src/look-page/main.ts sets it on its page (build-checks.test.mjs reads that
 * line and holds the two equal), so a built script that holds it holds the look test's code.
 */
export const LOOK_MARK = "shamble-look-page";

/**
 * Every page a development build holds beside the player's, in the order of their runs: `run`, the name its run goes
 * by (in `filesByRun`'s split and in what `builtPageProblems` reads); `label` and `short`, its names in the refusals;
 * its page, its folder and its mark; `sources`, its folder and npm's link to it, whose modules no chunk of the
 * player's run may hold; `worker`, whether its run has a Worker's chunk and a WebAssembly file of its own (the look
 * test's has neither: its run is held to `noWasmProblems`, and its run's read carries neither); and `wasm`, read only
 * where `worker` is true, whose WebAssembly that Worker loads: null for the players' own (the tool's play tab runs
 * the game), else the name of the module its run's read carries (the scene's bridge). An entry with no Worker holds
 * null there, which does not mean the players' own.
 */
export const DEV_PAGES = [
  {
    run: "tool",
    label: "the level tool",
    short: "the tool",
    page: EDITOR_PAGE,
    assets: EDITOR_ASSETS,
    mark: TOOL_MARK,
    sources: ["packages/editor/", "node_modules/@shamble/editor/"],
    worker: true,
    wasm: null,
  },
  {
    run: "scene",
    label: "the economy scene",
    short: "the scene",
    page: SCENE_PAGE,
    assets: SCENE_ASSETS,
    mark: SCENE_MARK,
    sources: ["packages/economy-scene/", "node_modules/@shamble/economy-scene/"],
    worker: true,
    wasm: "the economy bridge's",
  },
  {
    run: "look",
    label: "the look test",
    short: "the look test",
    page: LOOK_PAGE,
    assets: LOOK_ASSETS,
    mark: LOOK_MARK,
    sources: ["packages/client/src/look-page/", "node_modules/@shamble/client/src/look-page/"],
    worker: false,
    wasm: null,
  },
];

/** Whether a file of the page's folder is one the run of `page` writes: its page, or a file under its folder. */
const ownedBy = (page, name) => name === page.page || name.startsWith(`${page.assets}/`);

/**
 * The entry of `DEV_PAGES` whose run goes by `run`; it throws for a name no entry has.
 * @param {string} run
 */
export function devPage(run) {
  const page = DEV_PAGES.find((each) => each.run === run);
  if (page === undefined) throw new Error(`no development-only page's run is named ${run}`);
  return page;
}

/**
 * Which run wrote each file of the page's folder, told by its name: the run of each page of `DEV_PAGES` writes its
 * page and what lies under its folder (the tool's run `editor.html` and `editor-assets/`), the player's run everything
 * else. The one split that every rule held per run reads (the advisor agent's condition 6 on L2): since L2 the tool's
 * run carries the game's start, with a Worker chunk and a WebAssembly file of its own, and the scene's run its own
 * Worker and its bridge's; the look test's run has neither. The split goes by name in every build; in a production
 * build no file of a development-only page may be there at all (refused on its own, `devFileProblems`). Each file is
 * handed on as it came, in its order.
 * @template {{ name: string }} F
 * @param {F[]} files
 * @returns {{ player: F[], tool: F[], scene: F[], look: F[] }}
 */
export function filesByRun(files) {
  const runs = { player: files.filter(({ name }) => !DEV_PAGES.some((page) => ownedBy(page, name))) };
  for (const page of DEV_PAGES) runs[page.run] = files.filter(({ name }) => ownedBy(page, name));
  return runs;
}

/**
 * No chunk of the player's run, the page's or the Worker's, holds a module of `page` (an entry of `DEV_PAGES`): one
 * line for each that does, by its folder or through npm's link to it (were links ever kept). Read from each chunk's
 * own module list (Rolldown's `moduleIds`), with a virtual module's leading NUL and any query taken off and back
 * slashes turned. It refuses to pass on nothing: an empty list, a list with no entry chunk from the player's page
 * (found as Vite finds a page's chunk: an entry whose module is the page), and a chunk without its module list are
 * each a line, so a Vite or Rolldown change that collected nothing cannot pass it. The player's run alone is read:
 * it is the run players get. In the tool's run, the tool's source rule (sources.spec.ts) holds what the tool's own
 * files name, and the run's glue and Wasm rules hold a bridge's glue and WebAssembly. Not checked: the client's three
 * doors that only the tool uses (`./start`, `./map`, `./verdict`; no player file imports them) may name anything, so a
 * page's glue-free module imported behind them would reach the tool's run unread (development builds only).
 * @param {(typeof DEV_PAGES)[number]} page
 * @param {{ fileName: string, isEntry?: boolean, facadeModuleId?: string | null, moduleIds?: string[] }[]} chunks
 * @param {string} root the repository's root as the build sees it
 */
export function devChunkProblems(page, chunks, root) {
  if (chunks.length === 0) return [`the player's run reported no chunk: ${page.label}'s chunk check read nothing`];
  const base = root.replaceAll("\\", "/").replace(/\/+$/, "");
  const id = (moduleId) => moduleId.replace(/^\0/, "").split("?", 1)[0].replaceAll("\\", "/");
  const folders = page.sources.map((folder) => `${base}/${folder}`);
  const problems = [];
  if (!chunks.some((chunk) => chunk.isEntry === true && id(chunk.facadeModuleId ?? "") === `${base}/packages/client/index.html`)) {
    problems.push(`no entry chunk from the player's page (packages/client/index.html): ${page.label}'s chunk check cannot know it read the player's run`);
  }
  for (const chunk of chunks) {
    if (!Array.isArray(chunk.moduleIds)) {
      problems.push(`${chunk.fileName}: a chunk without its module list: ${page.label}'s chunk check cannot read it`);
      continue;
    }
    const found = chunk.moduleIds.map(id).filter((name) => folders.some((folder) => name.startsWith(folder)));
    if (found.length > 0) problems.push(`${chunk.fileName}: ${page.label}'s code in the player's run (${found.map((name) => path.posix.relative(base, name)).join(", ")})`);
  }
  return problems;
}

/**
 * The level tool's chunk check (L1's check B): `devChunkProblems` for the tool's entry.
 * @param {Parameters<typeof devChunkProblems>[1]} chunks
 * @param {string} root
 */
export function editorChunkProblems(chunks, root) {
  return devChunkProblems(devPage("tool"), chunks, root);
}

/**
 * The files of `page` (an entry of `DEV_PAGES`) in the built page, one line per breach. A production build holds none
 * of them: not its page, nothing under its folder, no file with its mark (and previews and players
 * get the production build alone). A development build holds its page, and its mark in a script of its own folder,
 * so its run is known to have built it.
 * @param {(typeof DEV_PAGES)[number]} page
 * @param {{ name: string, bytes: Uint8Array }[]} files
 * @param {boolean} production
 */
export function devFileProblems(page, files, production) {
  const holdsMark = ({ bytes }) => Buffer.from(bytes).toString("utf8").includes(page.mark);
  if (production) {
    return files.flatMap((file) => [
      ...(file.name === page.page ? [`${file.name}: ${page.label}'s page in a production build`] : []),
      ...(file.name.startsWith(`${page.assets}/`) ? [`${file.name}: a file of ${page.label}'s folder in a production build`] : []),
      ...(holdsMark(file) ? [`${file.name}: ${page.label}'s mark in a production build`] : []),
    ]);
  }
  return [
    ...(files.some(({ name }) => name === page.page) ? [] : [`${page.page}: a development build without ${page.label}'s page`]),
    ...(files.some((file) => ownedBy(page, file.name) && /\.js$/i.test(file.name) && holdsMark(file))
      ? []
      : [`a development build without ${page.label}'s mark (${JSON.stringify(page.mark)}) in a script of ${page.assets}/: its run built nothing of ${page.short}`]),
  ];
}

/**
 * A production build holds one page, `index.html`: one line for every other page (by `PAGE_ENDING`), in any folder,
 * but the pages of `DEV_PAGES`, each of which its own rule names (`devFileProblems`), so a breach is said once.
 * Nothing in a development build.
 * @param {{ name: string }[]} files
 * @param {boolean} production
 */
export function otherPageProblems(files, production) {
  if (!production) return [];
  return files
    .filter(({ name }) => PAGE_ENDING.test(name) && name !== "index.html" && !DEV_PAGES.some((page) => page.page === name))
    .map(({ name }) => `${name}: a page other than index.html in a production build`);
}

/**
 * The level tool's file check (L1's check C) as it was written: the one-page rule and `devFileProblems` for the
 * tool's entry.
 * @param {{ name: string, bytes: Uint8Array }[]} files
 * @param {boolean} production
 */
export function editorFileProblems(files, production) {
  return [...otherPageProblems(files, production), ...devFileProblems(devPage("tool"), files, production)];
}

/**
 * The run of `page` (an entry of `DEV_PAGES`) wrote only its own files: the page's folder, read before and after that
 * run, holds every file of before byte for byte, and every new file is its page or lies under its folder, whatever
 * another run's names would make of it. Read from the folder itself, not from the run's own report, so a
 * public-folder copy or any other write outside its bundle is seen too. A file of before is named by the run that
 * wrote it (by `filesByRun`'s names). One line per breach, and one when nothing was read before the run.
 * @param {(typeof DEV_PAGES)[number]} page
 * @param {{ name: string, bytes: Uint8Array }[]} before
 * @param {{ name: string, bytes: Uint8Array }[]} after
 */
export function devRunProblems(page, before, after) {
  if (before.length === 0) return [`the page's folder held no file before ${page.label}'s run: its run rule read nothing`];
  const now = new Map(after.map(({ name, bytes }) => [name, bytes]));
  const was = new Set(before.map(({ name }) => name));
  const writer = (name) => `${DEV_PAGES.find((other) => ownedBy(other, name))?.label ?? "the player"}'s run`;
  const problems = [];
  for (const { name, bytes } of before) {
    const kept = now.get(name);
    if (kept === undefined) problems.push(`${name}: a file of ${writer(name)}, gone after ${page.label}'s run`);
    else if (!Buffer.from(kept).equals(Buffer.from(bytes))) problems.push(`${name}: a file of ${writer(name)}, changed by ${page.label}'s run`);
  }
  for (const { name } of after.filter((file) => !was.has(file.name) && !ownedBy(page, file.name))) {
    problems.push(`${name}: written by ${page.label}'s run outside ${page.page} and ${page.assets}/`);
  }
  return problems;
}

/**
 * The level tool's run rule (L1's check C): `devRunProblems` for the tool's entry.
 * @param {{ name: string, bytes: Uint8Array }[]} before
 * @param {{ name: string, bytes: Uint8Array }[]} after
 */
export function editorRunProblems(before, after) {
  return devRunProblems(devPage("tool"), before, after);
}

/**
 * Whether a file of a run is a script, by its ending in any case of letters: `.js`, `.mjs` or `.cjs`. Any case, as
 * the glue rule reads `.js` since N4 (`glueProblems`): the zip's server lower-cases an ending before it picks the type
 * it serves (serve.mjs), so `X.JS` runs as a script. More than that rule: `.mjs` and `.cjs`, a script's other names.
 */
const isScript = (name) => /\.[cm]?js$/i.test(name);

/**
 * The stricter rule of a run with no Worker and no WebAssembly (an entry of `DEV_PAGES` with `worker: false`: the
 * look test's), one line per breach: no script of the run holds the Wasm's glue, none names WebAssembly, and no file
 * of the run is a WebAssembly module, by its name's ending (in any case) or by its first four bytes. Every script of
 * the run is read, whichever bundle wrote it: a Worker's chunk made there is held to the same.
 * @param {{ name: string, bytes: Uint8Array }[]} files
 */
export function noWasmProblems(files) {
  const magic = Buffer.from([0x00, 0x61, 0x73, 0x6d]);
  const scripts = files.filter(({ name }) => isScript(name)).map(({ name, bytes }) => ({ name, text: Buffer.from(bytes).toString("utf8") }));
  return [
    ...scripts.filter(({ text }) => /__wbindgen|__wbg_/.test(text)).map(({ name }) => `${name}: the Wasm's glue in a run with no Worker`),
    ...scripts.filter(({ text }) => text.includes("WebAssembly")).map(({ name }) => `${name}: a script names WebAssembly in a run with no WebAssembly`),
    ...files
      .filter(({ name, bytes }) => /\.wasm$/i.test(name) || Buffer.from(bytes.subarray(0, 4)).equals(magic))
      .map(({ name }) => `${name}: a WebAssembly file in a run with no WebAssembly`),
  ];
}

/**
 * Every refusal of a built page, from what the build read of it: one pure function, so a test drives each rule's
 * breach into the build's own list (test-engineer's F1 on L1; the advisor agent's condition 13 on L2). The rules held
 * per run read `filesByRun`'s split (its condition 6): the glue rule each run with its own Worker chunk; the players'
 * WebAssembly in each run, and no other; the development markers in the player's files alone. One line per breach.
 * @param {object} read
 * @param {boolean} read.production
 * @param {{ name: string, bytes: Uint8Array }[]} read.files the page's folder, file by file, without the zip's server
 * @param {{ name: string, raw: number }[]} read.rows their size table
 * @param {Uint8Array} read.playersWasm the WebAssembly the Worker's bindings were written for
 * @param {string | undefined} read.stamp the built-file check's stamp text, or nothing when it left none
 * @param {string} read.root the repository's root as the build sees it
 * @param {{ chunks: object[], worker: string }} read.player the player's run: its chunks (the page's and the Worker's), its Worker chunk
 * @param {{ worker: string, before: object[], after: object[] } | null} read.tool a development build's tool run: its
 *   Worker chunk, and the page's folder read before and after it (nothing in a production build)
 * @param {{ worker: string, wasm: Uint8Array, before: object[], after: object[] } | null} read.scene a development
 *   build's scene run: the same, and the bridge's WebAssembly its Worker's bindings were written for. Each page of
 *   `DEV_PAGES` is read under its run's name; a page with no read is refused in a development build.
 * @param {{ worker?: null, wasm?: null, before: object[], after: object[] } | null} read.look a development build's
 *   look run: the page's folder read before and after it, and no Worker's chunk and no WebAssembly. Its entry names
 *   neither, so its files are held to `noWasmProblems`, and a read that carries either is refused: build.mjs's list
 *   of runs and `DEV_PAGES` then disagree. (The other way round, a read with no Worker's chunk under an entry that
 *   has one, is the glue rule's first line.)
 */
export function builtPageProblems(read) {
  const { production, files, rows, playersWasm, stamp, root, player } = read;
  const runs = filesByRun(files);
  return [
    ...tooLarge(rows).map((row) => `${row.name}: a served file reaches 25 MiB`),
    ...cspProblems(files),
    ...bundleProblems(runs.player, production, player.worker),
    // The page's WebAssembly is the Worker's file, and the Worker's file is the one the built-file check walked.
    ...stampProblems(stamp, playersWasm),
    ...wasmProblems(runs.player, playersWasm),
    ...contentProblems(files),
    ...replayProblems(files, production),
    ...otherPageProblems(files, production),
    // Each development-only page: none of its code in the player's run; its files in a development build alone; its
    // run's own glue and WebAssembly (the players' for the tool, the bridge's for the scene; none at all for the look
    // test); its run wrote only its own.
    ...DEV_PAGES.flatMap((page) => {
      const run = read[page.run] ?? null;
      if (run === null) {
        const unread = production ? [] : [`a development build without ${page.label}'s run read: its rules read nothing`];
        return [...devChunkProblems(page, player.chunks, root), ...devFileProblems(page, files, production), ...unread];
      }
      const [wasm, whose] = page.wasm === null ? [playersWasm, "the players'"] : [run.wasm, page.wasm];
      // A run with a Worker: the glue rule with its own Worker's chunk, and its own WebAssembly. A run with none: the
      // stricter rule, and a read that carries a Worker's chunk or a WebAssembly all the same is the two lists' disagreement.
      const own =
        page.worker === true
          ? [
              ...glueProblems(runs[page.run], run.worker),
              ...(wasm instanceof Uint8Array ? wasmProblems(runs[page.run], wasm, whose) : [`${whose} WebAssembly was not read: the Wasm rule read nothing`]),
            ]
          : [
              ...noWasmProblems(runs[page.run]),
              ...((run.worker ?? null) !== null || (run.wasm ?? null) !== null
                ? ["its read carries a Worker's chunk or a WebAssembly, and its entry names neither: the build's two lists of runs disagree"]
                : []),
            ];
      return [
        ...devChunkProblems(page, player.chunks, root),
        ...devFileProblems(page, files, production),
        ...own.map((line) => `${page.label}'s run: ${line}`),
        ...devRunProblems(page, run.before, run.after),
      ];
    }),
  ];
}

/**
 * Refuses an output folder the build must not empty. Vite clears the folder it builds into, so the folder is either
 * the page's own `dist` or one whose name starts with `dist-`: a mistyped `--out-dir` cannot wipe sources or notes.
 */
export function checkOutDir(outDir, defaultDir) {
  if (outDir !== defaultDir && !/^dist-[\w.-]+$/.test(outDir.split(/[\\/]/).pop() ?? "")) {
    throw new Error(`--out-dir must be a folder named dist-<something>, because the build empties it: ${outDir}`);
  }
}

/**
 * Variables through which cargo's or the tool's settings can be changed from outside with no diff in the repository:
 * among them every `RUSTC_*`, the names through which a stable cargo takes nightly-only features (`__CARGO_*`,
 * `CARGO_UNSTABLE_*`), and the one variable a build script of the tree reads (`ENSURE_NO_PANIC`, the `libm` crate's:
 * it changes how that crate is compiled). Not refused: the two that name the build folder, which the build's `--target-dir` overrides.
 * Not covered: cargo's config files outside the repository, through which a profile setting (overflow checks among
 * them), a linker, a compiler wrapper or an `[env]` table can still be set with no diff here (the quality gate's
 * flag check); only their `rustflags` are shut out, by the build itself, which gives cargo its own (build.mjs,
 * `cargoEnv`).
 */
export const CARGO_OVERRIDES = new RegExp(
  "^(?!CARGO_(BUILD_)?TARGET_DIR$)(RUSTFLAGS|CARGO_ENCODED_RUSTFLAGS|RUSTC(_.*)?|RUSTUP_TOOLCHAIN|CARGO_INCREMENTAL|" +
    "__CARGO_.*|CARGO_(BUILD|PROFILE|RESOLVER|TARGET|UNSTABLE)_.*|WASM_BINDGEN_.*|RUST_LOG|ENSURE_NO_PANIC)$",
);

/**
 * The names in `env` that the Wasm build refuses, in the environment's order. Only names are read, never a value;
 * they are compared in upper case, because Windows takes a variable's name without regard to case.
 */
export function refusedBuildSettings(env) {
  return Object.keys(env).filter((name) => CARGO_OVERRIDES.test(name.toUpperCase()));
}


/**
 * The crates in `cargo tree`'s flat list (`-e normal,no-proc-macro --prefix none`) that are not ours: what is
 * compiled for the target and linked into the Wasm beside the workspace's own crates. Ours is a crate whose source
 * is a folder under `<root>/crates/` (`[profile.release]` covers it); a crate from the registry, from git, from
 * another registry or from a folder elsewhere all count, whatever cargo prints after its version. A line this
 * cannot read, a proc-macro, or a tree that does not start at `rootCrate` is a refusal: the list must be exact.
 */
export function runtimeCrates(treeText, root, rootCrate = "sim-wasm") {
  const ours = `${root.replaceAll("\\", "/").replace(/\/+$/, "")}/crates/`;
  const names = new Set();
  const lines = treeText.split("\n").filter((text) => text.trim() !== "");
  if (!(lines[0] ?? "").startsWith(`${rootCrate} v`)) throw new Error(`cargo tree did not start at ${rootCrate}: the overflow check has nothing to read`);
  for (const line of lines) {
    const entry = /^([A-Za-z0-9_-]+) v[0-9][^ ]*( \(([^)]*)\))?( \(\*\))?$/.exec(line.trim());
    if (entry === null || entry[3] === "proc-macro") throw new Error(`cargo tree printed a line the overflow check cannot place: ${line}`);
    if (!(entry[3] ?? "").replaceAll("\\", "/").startsWith(ours)) names.add(entry[1]);
  }
  return [...names].sort();
}

/** The crates the root `Cargo.toml` turns overflow checks on for by name: `[profile.release.package.<name>]`. */
export function overriddenCrates(cargoToml) {
  const names = [];
  for (const block of cargoToml.split(/^(?=\[)/m)) {
    const header = /^\[profile\.release\.package\.("?)([A-Za-z0-9_-]+)\1\]\s*$/m.exec(block.split("\n", 1)[0]);
    if (header !== null && /^overflow-checks\s*=\s*true\s*(#.*)?$/m.test(block)) names.push(header[2]);
  }
  return names.sort();
}

/**
 * The runtime crates of a build that would ship with overflow checks off: in the tree, and without a named override
 * (ADR 0002 part 4: the workspace's `"*"` turns them off for every crate that is not named). Empty when all is well.
 */
export function missingOverflowOverrides(treeText, cargoToml, root) {
  const overridden = new Set(overriddenCrates(cargoToml));
  return runtimeCrates(treeText, root).filter((name) => !overridden.has(name));
}

/**
 * What one build resolves for the simulation, from `cargo tree -e features,normal,no-proc-macro --prefix depth
 * --no-dedupe`: every feature of `sim` and of every package `sim` depends on, with those packages' versions,
 * sorted. Cargo prints a feature where it is asked for: a server that turns a feature on for a dependency it shares
 * with `sim` shows it under the server, so the whole tree is read, not `sim`'s branch alone. ADR 0002 part 3 wants
 * this list identical in every build that runs the simulation (PM-0004-74), because cargo unifies features over
 * everything one command builds.
 *
 * `closureTree` says which packages are `sim`'s (the tree on normal edges); `treeText` may be the same build's tree
 * with `dev` edges too, as the tests are built: a feature a dev-dependency turns on is then seen, and `sim`'s own
 * dev-dependencies do not count as its dependencies. Not modelled: a build made with other `--features` flags or a
 * narrower `-p` list than the one the tree was asked for (CI's release test line is one). Throws without a `sim`.
 *
 * A known clash, kept loud: ADR 0002 part 5 plans a feature that only dev-dependencies turn on (the generated
 * types). The day it reaches `sim` or one of its dependencies this compare refuses it and every build stops. The
 * content kinds' generated types did not need it: `content`, on which `sim` depends, takes the type writer as a
 * dev-dependency with no feature, and its derive stands under `cfg(test)`, so no feature reaches `sim`'s tree and
 * the lists are the same with and without it (security-auditor's check of 2026-11-27).
 */
export function simFeatureList(treeText, closureTree = treeText) {
  const parse = (text) => text.split("\n").map((line) => /^(\d+)(.*?)( \(command-line\))?$/.exec(line)).filter((line) => line !== null);
  const nameOf = (text) => /^([A-Za-z0-9_-]+) (v[0-9]|feature ")/.exec(text)?.[1];
  const closure = new Set(["sim"]);
  let seen = false;
  let under = -1;
  for (const [, depthText, text] of parse(closureTree)) {
    const depth = Number(depthText);
    if (under !== -1 && depth > under) closure.add(nameOf(text));
    else under = /^sim v[0-9]/.test(text) ? depth : -1;
    seen ||= under !== -1;
  }
  if (!seen) throw new Error("cargo tree printed no sim crate: the feature check has nothing to read");
  const found = new Set();
  for (const [, , text] of parse(treeText)) {
    const name = nameOf(text);
    if (closure.has(name) && (text.includes(' feature "') || name !== "sim")) found.add(text.replace(/ \([^)]*\)$/, ""));
  }
  return [...found].sort();
}

/** The name `build.mjs` gives the list of the tests as `cargo test --workspace` builds them. */
export const NATIVE_TESTS = "the native tests";

/**
 * The two named exceptions to "the same features in every build" (Mustafa's FEATURE-COMPARE (a), 2026-11-26: "Two
 * named exceptions, each pinned to exact entries and versions ... any other difference still stops every build").
 * A change of either package's version needs his yes again: its entry no longer matches, and every build stops.
 *
 * 1. `safe_arch` exists only where the target is x86: `wide` (which the collision library's `simba` always turns
 *    on) names it under a target condition, so the native tests hold these three entries and no WebAssembly build
 *    may hold any entry of that package.
 * 2. `thiserror`'s `std` is turned on by the type writer, a dev-dependency: the native tests hold these two
 *    entries, and only while the players' list holds exactly this version of the package.
 *
 * Maps, so that a package named like a property of every object cannot be found by accident.
 */
export const TARGET_ONLY_ENTRIES = new Map([["safe_arch", ["safe_arch v1.2.0", 'safe_arch feature "bytemuck"', 'safe_arch feature "default"']]]);
export const TEST_ONLY_FEATURES = new Map([["thiserror v2.0.21", ['thiserror feature "default"', 'thiserror feature "std"']]]);

/**
 * Where the simulation's feature lists differ between builds. `lists` maps a build's name to its
 * `simFeatureList`; the first is the players' Wasm, which every other list is held against.
 *
 * Refused, one line each: a list that holds two versions of one package (also when every list agrees); any entry
 * of a target-only package in a list other than the native tests' (also when every list agrees); an entry only
 * the players' list has; an entry another list has beyond the players', unless that list is the native tests'
 * and the entry is, to the letter, one of the two named exceptions' (the second only while the players' list
 * holds the exception's own version entry). Nothing is excused in any other list.
 */
export function simFeatureDifferences(lists, targetOnly = TARGET_ONLY_ENTRIES, testOnly = TEST_ONLY_FEATURES) {
  const nameOf = (entry) => /^([A-Za-z0-9_-]+) (v[0-9]|feature ")/.exec(entry)?.[1];
  const [[firstName, first], ...rest] = Object.entries(lists);
  const problems = [];
  for (const [name, list] of Object.entries(lists)) {
    const versions = list.filter((entry) => /^[A-Za-z0-9_-]+ v[0-9]/.test(entry));
    for (const entry of versions) {
      const twin = versions.find((other) => other !== entry && nameOf(other) === nameOf(entry));
      if (twin !== undefined && entry < twin) problems.push(`${name} holds two versions of one package the simulation runs on: ${entry} and ${twin}`);
    }
    const strays = name === NATIVE_TESTS ? [] : list.filter((entry) => targetOnly.has(nameOf(entry)));
    if (strays.length > 0) problems.push(`${name} holds ${JSON.stringify(strays)}, which only ${NATIVE_TESTS} may hold (a package of one target)`);
  }
  for (const [name, list] of rest) {
    const excused = (entry) =>
      name === NATIVE_TESTS &&
      ((targetOnly.get(nameOf(entry)) ?? []).includes(entry) || [...testOnly].some(([version, features]) => features.includes(entry) && first.includes(version)));
    const more = list.filter((entry) => !first.includes(entry) && !excused(entry));
    const fewer = first.filter((entry) => !list.includes(entry));
    if (more.length > 0 || fewer.length > 0) {
      problems.push(`the simulation's features differ between ${firstName} and ${name}: only ${name} has ${JSON.stringify(more)}; only ${firstName} has ${JSON.stringify(fewer)}`);
    }
  }
  return problems;
}

/**
 * The compiler flag that writes one fixed place instead of the builder's own cargo folder into panic locations of
 * registry crates, so one commit gives the same Wasm bytes on every machine (RR-F5). `cargoHome` is `CARGO_HOME`,
 * or nothing: cargo reads an empty value as unset, and then its home is `.cargo` under the user's home folder; a
 * relative value is resolved against `base`, the folder cargo is run in, because the compiler matches the flag
 * against absolute paths. A path with a control character in it is refused: the flags travel in one variable that
 * is split at such a character, so the rest of the path would arrive as a flag of its own.
 */
export function registryRemapFlag(cargoHome, homeDir, base) {
  const home = path.resolve(base, cargoHome === undefined || cargoHome === "" ? path.join(homeDir, ".cargo") : cargoHome);
  if (/[\u0000-\u001f\u007f]/.test(home)) throw new Error("cargo's home folder has a control character in its path: the build cannot name it in a compiler flag");
  return `--remap-path-prefix=${home.replaceAll("\\", "/").replace(/\/+$/, "")}/registry/src=/cargo/registry/src`;
}

// The built-file check: what the players' WebAssembly may hold, read from the file itself. Mustafa's MUL-ADD (a)
// of 2026-11-24 ("The fused multiply-add stays banned in the simulation; it writes a * b + c") asked for it in the
// pull request that brings the first outside crate; PM-0004-23 asks for a build check that fails on a maths call
// whose result is not the same on every target; PM-0004-25 keeps vector instructions out. The functions below read
// bytes and return what they found; `twinProblems` and `productionProblems` are what the build calls, and the build
// throws on any line of theirs. There is no switch, variable or list entry that skips a rule.

/** A reader over bytes: a read past the end, or a number longer than its type allows, throws with `what` named. */
function reader(bytes, what) {
  let at = 0;
  const fail = (why) => {
    throw new Error(`${what}: ${why} (at byte ${at} of ${bytes.length})`);
  };
  const self = {
    fail,
    done: () => at >= bytes.length,
    rest: () => bytes.subarray(at),
    byte: () => (at < bytes.length ? bytes[at++] : fail("it ends in the middle of a value")),
    /** An unsigned number of at most 32 bits; the padded five-byte form a linker writes is read like the short one. */
    u32() {
      let value = 0;
      for (let k = 0; k < 5; k += 1) {
        const b = self.byte();
        value += (b & 0x7f) * 2 ** (7 * k);
        if ((b & 0x80) === 0) return value <= 0xffff_ffff ? value : fail("a number over 32 bits");
      }
      return fail("a number longer than five bytes");
    },
    /** Steps over one number of at most `most` bytes, whatever its sign. */
    skipNumber(most) {
      for (let k = 0; k < most; k += 1) if ((self.byte() & 0x80) === 0) return;
      fail(`a number longer than ${most} bytes`);
    },
    take(length) {
      if (length > bytes.length - at) fail("it ends in the middle of a value");
      at += length;
      return bytes.subarray(at - length, at);
    },
    text: () => Buffer.from(self.take(self.u32())).toString("utf8"),
  };
  return self;
}

/** A WebAssembly file's sections in its own order: `id`, a custom section's `name`, and `bytes` (what follows). */
function wasmSections(bytes, what) {
  if (bytes.length < 8 || [0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00].some((b, i) => bytes[i] !== b)) {
    throw new Error(`${what}: not a WebAssembly module of version 1`);
  }
  const file = reader(bytes.subarray(8), what);
  const sections = [];
  while (!file.done()) {
    const id = file.byte();
    const content = reader(file.take(file.u32()), `${what}, section ${id}`);
    const name = id === 0 ? content.text() : undefined;
    sections.push({ id, name, bytes: content.rest() });
  }
  return sections;
}

const IMPORT_KINDS = ["function", "table", "memory", "global", "tag"];

/** Every import of a WebAssembly file, in its order: `module`, `name` and `kind` (one of `IMPORT_KINDS`). */
export function wasmImports(bytes, what = "the WebAssembly file") {
  const imports = [];
  for (const section of wasmSections(bytes, what).filter(({ id }) => id === 2)) {
    const r = reader(section.bytes, `${what}, its imports`);
    for (let left = r.u32(); left > 0; left -= 1) {
      const [module, name, kind] = [r.text(), r.text(), r.byte()];
      if (kind === 0) r.u32();
      else if (kind === 1 || kind === 2) {
        if (kind === 1) r.byte();
        const flags = r.byte();
        r.skipNumber(10);
        if ((flags & 1) === 1) r.skipNumber(10);
      } else if (kind === 3) r.take(2);
      else if (kind === 4) {
        r.take(1);
        r.u32();
      } else r.fail(`an import of kind ${kind}`);
      imports.push({ module, name, kind: IMPORT_KINDS[kind] });
    }
    if (!r.done()) r.fail("bytes after the last import");
  }
  return imports;
}

/**
 * The name of every function of a WebAssembly file, by its index, from the file's `name` section. Throws when the
 * file has not exactly one such section or when a function has no name in it: a rule that reads names must not pass
 * because the names are gone.
 */
export function wasmFunctionNames(bytes, what = "the WebAssembly file") {
  const sections = wasmSections(bytes, what);
  const named = sections.filter(({ id, name }) => id === 0 && name === "name");
  if (named.length !== 1) throw new Error(`${what}: ${named.length} name sections, not one: the name rules have nothing to read`);
  const functions =
    wasmImports(bytes, what).filter(({ kind }) => kind === "function").length +
    sections.filter(({ id }) => id === 3).reduce((sum, section) => sum + reader(section.bytes, what).u32(), 0);
  const names = new Array(functions).fill(undefined);
  const r = reader(named[0].bytes, `${what}, its name section`);
  while (!r.done()) {
    const id = r.byte();
    const part = reader(r.take(r.u32()), `${what}, its function names`);
    if (id !== 1) continue;
    for (let left = part.u32(); left > 0; left -= 1) {
      const index = part.u32();
      if (index >= functions) part.fail(`a name for function ${index} of ${functions}`);
      names[index] = part.text();
    }
  }
  const nameless = names.filter((name) => name === undefined || name === "").length;
  if (functions === 0 || nameless > 0) throw new Error(`${what}: ${nameless} of its ${functions} functions have no name: the name rules cannot see them`);
  return names;
}

/** The entries of a WebAssembly file's `target_features` section as the tools write them (`+simd128`). Throws without one. */
export function wasmTargetFeatures(bytes, what = "the WebAssembly file") {
  const found = wasmSections(bytes, what).filter(({ id, name }) => id === 0 && name === "target_features");
  if (found.length !== 1) throw new Error(`${what}: ${found.length} target_features sections, not one`);
  const r = reader(found[0].bytes, `${what}, its target features`);
  const features = [];
  for (let left = r.u32(); left > 0; left -= 1) features.push(String.fromCharCode(r.byte()) + r.text());
  if (!r.done()) r.fail("bytes after the last feature");
  return features;
}

/** The value types a local or a block may have: the four numbers, the vector, and the two reference types. */
const VALUE_TYPES = new Set([0x7f, 0x7e, 0x7d, 0x7c, 0x7b, 0x70, 0x6f]);

/**
 * What follows each instruction this check knows, by opcode: `u` an index, `m` a load's or store's alignment and
 * offset, `i` and `I` a 32-bit and a 64-bit constant, `f` and `F` four and eight bytes of a float, `t` a branch
 * table, `s` a typed select's types, `h` a reference's type. Here are the instructions of WebAssembly 1.0 and of
 * the features `TARGET_FEATURES_ALLOWED` names; an opcode that is not here stops the build.
 */
const IMMEDIATES = new Map([
  ...[0x00, 0x01, 0x05, 0x0f, 0x1a, 0x1b, 0xd1].map((op) => [op, ""]),
  ...[0x0c, 0x0d, 0x10, 0x20, 0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x3f, 0x40, 0xd2].map((op) => [op, "u"]),
  ...Array.from({ length: 0x3e - 0x28 + 1 }, (_, k) => [0x28 + k, "m"]),
  ...Array.from({ length: 0xc4 - 0x45 + 1 }, (_, k) => [0x45 + k, ""]),
  ...[[0x0e, "t"], [0x11, "uu"], [0x1c, "s"], [0x41, "i"], [0x42, "I"], [0x43, "f"], [0x44, "F"], [0xd0, "h"]],
]);
/** The same for the instructions behind the prefix 0xFC: the saturating conversions, and the bulk memory and table ones. */
const IMMEDIATES_FC = ["", "", "", "", "", "", "", "", "uu", "u", "uu", "u", "uu", "u", "uu", "u", "u", "u"];

/**
 * Walks every function body of a WebAssembly file, instruction by instruction, and returns how many `bodies` and
 * `instructions` it read and `vector`: for each body that holds a vector instruction (the prefix 0xFD: SIMD, the
 * relaxed kind and its four fused multiply-adds among them), the body's place and the first such instruction's
 * number. The walk reads no further in such a body. A constant's bytes are stepped over, never read as opcodes.
 *
 * Throws, so that nothing unread can pass: an opcode it does not know, a body that does not end exactly at its
 * declared size with every block closed, a type it does not know.
 */
export function wasmCodeOpcodes(bytes, what = "the WebAssembly file") {
  const result = { bodies: 0, instructions: 0, vector: [] };
  for (const section of wasmSections(bytes, what).filter(({ id }) => id === 10)) {
    const code = reader(section.bytes, `${what}, its code`);
    for (let left = code.u32(); left > 0; left -= 1) {
      const place = result.bodies;
      result.bodies += 1;
      const body = reader(code.take(code.u32()), `${what}, function body ${place}`);
      const valueType = (b) => (VALUE_TYPES.has(b) ? b : body.fail(`a type this check does not know (0x${b.toString(16)})`));
      for (let groups = body.u32(); groups > 0; groups -= 1) {
        body.u32();
        valueType(body.byte());
      }
      let vector = false;
      for (let depth = 0; depth >= 0 && !vector; ) {
        const op = body.byte();
        result.instructions += 1;
        if (op === 0x0b) depth -= 1;
        else if (op === 0x02 || op === 0x03 || op === 0x04) {
          depth += 1;
          const type = body.byte();
          if ((type & 0x80) !== 0) body.skipNumber(4);
          else if (type >= 0x40 && type !== 0x40) valueType(type);
        } else if (op === 0xfd) {
          vector = true;
          result.vector.push({ body: place, instruction: body.u32() });
        } else {
          const sub = op === 0xfc ? body.u32() : undefined;
          const follows = sub === undefined ? IMMEDIATES.get(op) : IMMEDIATES_FC[sub];
          if (follows === undefined) body.fail(`an instruction this check does not know (0x${op.toString(16)}${sub === undefined ? "" : ` ${sub}`})`);
          for (const kind of follows) {
            if (kind === "u") body.u32();
            else if (kind === "m") {
              if (body.u32() >= 64) body.fail("a load or store that names a memory");
              body.skipNumber(10);
            }
            else if (kind === "i" || kind === "h") body.skipNumber(5);
            else if (kind === "I") body.skipNumber(10);
            else if (kind === "f" || kind === "F") body.take(kind === "f" ? 4 : 8);
            else if (kind === "t") for (let targets = body.u32() + 1; targets > 0; targets -= 1) body.u32();
            else for (let types = body.u32(); types > 0; types -= 1) valueType(body.byte());
          }
        }
      }
      if (!vector && !body.done()) body.fail("bytes after the function's last end");
    }
    if (!code.done()) code.fail("bytes after the last function body");
  }
  return result;
}

/**
 * Every reading of a function's name as `<length><text>`, at any place in it, and the whole name. Both of Rust's
 * naming schemes write each step of a path that way (`4libm4math4fmaf4fmaf`), so the set holds every step of the
 * path, wherever it stands (a generic function's name ends in the crate that used it, not in its own last step),
 * and some readings that are no step at all: a rule that refuses a step can then refuse too much, never too little.
 */
export function nameSteps(name) {
  const steps = new Set([name]);
  for (let at = 0; at < name.length; at += 1) {
    for (let digits = 1; digits <= 3 && /^[1-9][0-9]*$/.test(name.slice(at, at + digits)) && at + digits <= name.length; digits += 1) {
      const length = Number(name.slice(at, at + digits));
      // The newer scheme writes a `_` between the length and a text that itself starts with `_` or a digit.
      for (const start of name[at + digits] === "_" ? [at + digits, at + digits + 1] : [at + digits]) {
        if (start + length <= name.length) steps.add(name.slice(start, start + length));
      }
    }
  }
  return steps;
}

/** The steps a fused multiply-add is called by: C's names, and the Rust methods and helpers of the crates in the tree. */
export const FUSED_STEPS = ["fma", "fmaf", "fmaf16", "fmaf128", "fmal", "fma_round", "fma_wide_round", "mul_add", "simd_mul_add", "mul_add_assign"];

/**
 * One line for every function whose name holds a fused multiply-add's step (Mustafa's MUL-ADD): the toolchain's
 * `fmaf` and `fma`, the `libm` crate's, and any `mul_add` of any crate. Nothing lifts this rule, the allow-list of
 * maths routines included.
 */
export function fusedMultiplyAddProblems(names) {
  return names.flatMap((name) => {
    const steps = nameSteps(name);
    const found = FUSED_STEPS.filter((step) => steps.has(step));
    return found.length === 0 ? [] : [`${name}: a fused multiply-add (${found.join(", ")}): its bits differ between the native build and WebAssembly, so the simulation writes a * b + c (Mustafa's MUL-ADD)`];
  });
}

/**
 * The C names that std's float methods become in WebAssembly and whose results ADR 0004 part 7 does not promise
 * the same on every target: the transcendental functions, the powers, the float remainder.
 */
// prettier-ignore
export const BANNED_MATHS = [
  "sin", "cos", "tan", "sincos", "asin", "acos", "atan", "atan2", "sinh", "cosh", "tanh", "asinh", "acosh", "atanh", "exp", "exp2",
  "exp10", "expm1", "log", "log2", "log10", "log1p", "pow", "cbrt", "hypot", "erf", "erfc", "tgamma", "lgamma", "lgamma_r", "fmod",
  "remainder",
].flatMap((name) => (name === "lgamma_r" ? [name, "lgammaf_r"] : [name, `${name}f`])).concat(["__powisf2", "__powidf2"]);

/** One line for every function that is one of `BANNED_MATHS` by its whole name (PM-0004-23's build check). */
export function bannedMathsProblems(names) {
  return names.filter((name) => BANNED_MATHS.includes(name)).map((name) => `${name}: a maths function whose result is not the same on every target (ADR 0004 part 7)`);
}

/** The paths a name spells inside `crate`: for each place the crate's own step stands, the steps written right after it. */
function pathsInside(name, crate) {
  const key = `${crate.length}${crate}`;
  const paths = [];
  for (let from = name.indexOf(key); from !== -1; from = name.indexOf(key, from + 1)) {
    if (/[0-9]/.test(name[from - 1] ?? "")) continue;
    const steps = [];
    for (let at = from + key.length; ; ) {
      const length = /^[1-9][0-9]{0,2}/.exec(name.slice(at))?.[0];
      if (length === undefined) break;
      // The newer scheme's `_` between a length and a text that starts with `_` or a digit (`9___powisf2`).
      const start = at + length.length + (name.startsWith("_R") && name[at + length.length] === "_" ? 1 : 0);
      if (start + Number(length) > name.length) break;
      steps.push(name.slice(start, start + Number(length)));
      at = start + Number(length);
    }
    // The older scheme ends a name in a hash, written as one more step.
    if (/^h[0-9a-f]{16}$/.test(steps.at(-1) ?? "")) steps.pop();
    if (steps.length > 0) paths.push(steps.join("::"));
  }
  return paths;
}

/**
 * What a name without a path may be without being a maths routine: the bindings' own names, an export of ours (the
 * bindings end each in sixteen hex digits), and memory's routines.
 */
const PLAIN_NAMES = /^(__wbg_|__wbindgen_|__externref_)|_[0-9a-f]{16}$|^(memcpy|memmove|memset|memcmp|bcmp)$/;

/**
 * The maths routines in `names` that are not on the allow-list, one line each. A maths routine is: any function
 * of the `libm` crate; any function under `math` or `float` of the toolchain's `compiler_builtins`; and any
 * function with a plain name (C's naming) that is neither the bindings' nor one of memory's four. With the
 * collision library's `std` off, its sines, arc cosines and logarithms would arrive as the first kind, under
 * names `BANNED_MATHS` does not hold. `allowed` is `MATHS_ALLOWED` (maths-allowed.mjs): each entry names a routine
 * as `libm::math::sqrtf`, `compiler_builtins::math::libm_math::round` or `C::round`, and covers the steps below it.
 */
export function libmProblems(names, allowed) {
  const routines = allowed.map(({ routine }) => routine);
  const listed = (routine) => routines.some((entry) => routine === entry || routine.startsWith(`${entry}::`));
  return names.flatMap((name) => {
    const mangled = name.startsWith("_R") || name.startsWith("_ZN");
    const found = [
      ...pathsInside(name, "libm").map((path) => `libm::${path}`),
      ...pathsInside(name, "compiler_builtins").filter((path) => /^(math|float)(::|$)/.test(path)).map((path) => `compiler_builtins::${path}`),
      // A banned function and a fused multiply-add are refused by their own rules, which no list lifts.
      ...(mangled || PLAIN_NAMES.test(name) || BANNED_MATHS.includes(name) || FUSED_STEPS.includes(name) ? [] : [`C::${name}`]),
    ];
    return found.filter((routine) => !listed(routine)).map((routine) => `${name}: ${routine} is a maths routine outside the allow-list (packages/client/scripts/maths-allowed.mjs)`);
  });
}

/**
 * Crates that are in the lockfile and may not be in the players' file, each for its reason. `heapless` 0.8.0 has
 * nine advisories of 2026-11-18 (RUSTSEC-2026-0574 to -0582: unsound, fixed in 0.9.4). It comes with the collision
 * library's `alloc` feature through `rstar`, which the library uses in one file that it compiles only with its
 * `spade` feature; our line leaves that feature off, so nothing reaches either crate. This holds that reading: a
 * function of either in what was built stops the build. The version cannot move alone (`rstar` 0.13 asks for 0.8).
 */
export const UNLINKED_CRATES = ["heapless", "rstar"];

/**
 * One line for every function whose name holds one of `UNLINKED_CRATES` as a step: the crate's own functions, and
 * the standard library's code as that crate uses it (a generic function's name ends in the crate that used it).
 */
export function unlinkedCrateProblems(names) {
  return names.flatMap((name) => {
    const steps = nameSteps(name);
    return UNLINKED_CRATES.filter((crate) => steps.has(crate)).map((crate) => `${name}: a function of ${crate}, a crate the players' file is built without (build-checks.mjs, UNLINKED_CRATES, has the reason)`);
  });
}

/** The target features the players' WebAssembly is built with on the pinned toolchain: these, each switched on, and no other. */
// prettier-ignore
export const TARGET_FEATURES_ALLOWED = [
  "+bulk-memory", "+bulk-memory-opt", "+call-indirect-overlong", "+multivalue", "+mutable-globals", "+nontrapping-fptoint",
  "+reference-types", "+sign-ext",
];

/** What `wasmCodeOpcodes` and `wasmTargetFeatures` hold against a file: a vector instruction, a feature off the list. */
function instructionProblems(bytes, what, names) {
  const walked = wasmCodeOpcodes(bytes, what);
  const first = names === undefined ? 0 : names.length - walked.bodies;
  return [
    ...(walked.instructions > 0 ? [] : [`${what}: no instruction was read`]),
    ...walked.vector.map(({ body, instruction }) => {
      const fused = instruction >= 261 && instruction <= 264 ? ", a fused multiply-add of the relaxed kind (Mustafa's MUL-ADD)" : "";
      return `${what}: function body ${body}${names === undefined ? "" : ` (${names[first + body]})`} holds vector instruction 0xFD ${instruction}${fused}: the players' file is built without SIMD (PM-0004-25)`;
    }),
    ...wasmTargetFeatures(bytes, what).filter((feature) => !TARGET_FEATURES_ALLOWED.includes(feature)).map((feature) => `${what}: the target feature ${feature} is not one the players' file is built with`),
  ];
}

/** The steps that show a twin's names are whole: our own crate's and the standard library's. */
const SENTINEL_STEPS = ["sim_wasm", "core"];

/**
 * Every rule that reads the twin: cargo's own output for the players' WebAssembly, with its names, before the
 * bindings tool turns it into the file players get (the tool removes and renames, and cannot add a routine).
 * `what` names the twin in each line: the release one, and the dev-profile one, where nothing is inlined away.
 */
export function twinProblems(bytes, what, allowed) {
  const names = wasmFunctionNames(bytes, what);
  const steps = new Set(names.flatMap((name) => [...nameSteps(name)]));
  // The older naming scheme hides a path inside one step when it names a trait's method or a value's clean-up
  // (`_ZN67_$LT$heapless..vec..IntoIter...`), where a rule that reads steps would not see the crate. The pinned
  // toolchain writes the newer scheme for every crate; a twin that holds an older name is not read as if it did.
  const older = names.filter((name) => name.startsWith("_ZN"));
  return [
    ...(older.length === 0 ? [] : [`${what}: ${older.length} function names are in the older naming scheme (the first: ${older[0]}), which the name rules cannot read whole`]),
    ...SENTINEL_STEPS.filter((step) => !steps.has(step)).map((step) => `${what}: no function's name holds \`${step}\`: these are not the names the rules read`),
    ...fusedMultiplyAddProblems(names).map((line) => `${what}: ${line}`),
    ...bannedMathsProblems(names).map((line) => `${what}: ${line}`),
    ...libmProblems(names, allowed).map((line) => `${what}: ${line}`),
    ...unlinkedCrateProblems(names).map((line) => `${what}: ${line}`),
    ...instructionProblems(bytes, what, names),
  ];
}

/** The players' imports, to the letter: the two calls the bindings make (an error's text, a throw) and their table's set-up. */
export const PLAYERS_IMPORTS = ["__wbg_Error_208446807d0d1e30", "__wbg___wbindgen_throw_4c88d8bf264fd984", "__wbindgen_init_externref_table"].map((name) => ({
  module: "./sim_wasm_bg.js",
  name,
  kind: "function",
}));

/**
 * Every rule that reads the file players get, after the bindings tool: the instruction walk again (what ships is
 * what is walked); its imports, which are `PLAYERS_IMPORTS` and nothing else, so that no crate can add a call to
 * the host unseen (a clock, randomness, a maths function of JavaScript's); and no path of the machine that built
 * it (`machinePaths`: the builder's home, cargo's folder, the repository), which also shows the path remap held.
 */
export function productionProblems(bytes, machinePaths) {
  const what = "the players' WebAssembly";
  const same = (a, b) => a.module === b.module && a.name === b.name && a.kind === b.kind;
  const imports = wasmImports(bytes, what);
  const text = Buffer.from(bytes).toString("latin1");
  const paths = ["/home/", "/root/", "/Users/", "\\Users\\", ...machinePaths.filter((entry) => entry.length > 1)];
  return [
    ...instructionProblems(bytes, what),
    ...imports.filter((entry) => !PLAYERS_IMPORTS.some((known) => same(known, entry))).map((entry) => `${what} imports the ${entry.kind} ${entry.module} ${entry.name}, which is not one of the bindings' own ${PLAYERS_IMPORTS.length}`),
    ...PLAYERS_IMPORTS.filter((known) => imports.filter((entry) => same(known, entry)).length !== 1).map((known) => `${what} does not import ${known.name} exactly once`),
    ...[...new Set(paths)].filter((entry) => text.includes(entry)).map((entry) => `${what} holds a path of the machine that built it (${entry})`),
  ];
}

/** The stamp of one clean walk: the sha256 of each file the rules read, the players' own among them. */
export function walkedStamp({ twin, devTwin, production }) {
  const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
  return `${JSON.stringify({ twin: sha256(twin), devTwin: sha256(devTwin), production: sha256(production) })}\n`;
}

/**
 * Why a page may not be built from `playersWasm`: it is not the file the stamp says the built-file check walked
 * (`stampText` is the stamp file's text, or nothing when there is no stamp). Empty when the stamp is this file's.
 */
export function stampProblems(stampText, playersWasm) {
  let walked;
  try {
    walked = JSON.parse(stampText ?? "null")?.production;
  } catch {
    walked = undefined;
  }
  if (typeof walked !== "string") return ["the built-file check left no stamp: the players' WebAssembly was not walked"];
  const found = createHash("sha256").update(playersWasm).digest("hex");
  return found === walked ? [] : [`the players' WebAssembly (sha256 ${found}) is not the file the built-file check walked (${walked})`];
}
