// The development server's content: a save and the page's ask stand in one line for the content tool, the page is told
// what a save came to, and nothing runs that nobody asked for. The plugin is the config's own; the server and the tool
// are stand-ins, so no Vite and no cargo runs here.
import { EventEmitter } from "node:events";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { watchContent } from "../src/app/content-watch.ts";
import { contentPlugin } from "../vite.config.mjs";
import { WORDS_MAX } from "./content-queue.mjs";

const content = fileURLToPath(new URL("../../../content", import.meta.url));
const GUN = path.join(content, "weapons/smg.json");
/** Longer than the queue waits for a save to be over (100 ms), and than a run of the stand-in tool. */
const settled = () => new Promise((done) => setTimeout(done, 260));
/** Until `holds`, however slow the machine: a test that waits for nothing ends at the runner's own limit. */
const until = async (holds) => {
  while (!holds()) await new Promise((done) => setTimeout(done, 5));
};

/** A server with the plugin on it. The tool takes 40 ms a run and answers `answers` in turn, the last one ever after. */
function served(...answers) {
  const seen = { runs: 0, atOnce: 0, most: 0, told: [], watched: [] };
  const [watcher, httpServer] = [new EventEmitter(), new EventEmitter()];
  watcher.add = (folder) => seen.watched.push(folder);
  let handler;
  contentPlugin(async () => {
    const answer = answers[Math.min(seen.runs, answers.length - 1)];
    seen.runs += 1;
    seen.atOnce += 1;
    seen.most = Math.max(seen.most, seen.atOnce);
    await new Promise((done) => setTimeout(done, 40));
    seen.atOnce -= 1;
    if (answer instanceof Error) throw answer;
    return answer;
  }).configureServer({ middlewares: { use: (one) => (handler = one) }, watcher, httpServer, ws: { send: (event, saved) => seen.told.push([event, saved]) } });
  const save = (file = GUN) => watcher.emit("all", "change", file);
  /** The page's ask: the answer's status and body. */
  const ask = (headers = {}) =>
    new Promise((done) => {
      let status;
      handler({ method: "GET", url: "/content.json", headers }, { writeHead: (code) => (status = code), end: (body) => done([status, String(body)]) }, () => done(["next"]));
    });
  return { seen, save, ask, close: () => httpServer.emit("close") };
}

const TAKEN = { ok: true, words: "", bytes: Buffer.from('{"a": 1}') };
const REFUSED = { ok: false, words: "the content is refused: a byte, in weapons/smg.json, line 3 column 26, at damage\nmore\n" };

test("a server nobody saves under runs no tool, and only a file under content/ counts", async () => {
  const { seen, save } = served(TAKEN);
  save(path.join(content, "../crates/sim/src/lib.rs"));
  save(`${content}-old/smg.json`);
  await settled();
  expect([seen.watched, seen.runs, seen.told]).toEqual([[content], 0, []]);
});

test("a burst of saves is one run, and saves during a run are one more", async () => {
  const { seen, save } = served(TAKEN);
  for (let times = 0; times < 5; times += 1) save();
  await until(() => seen.atOnce === 1);
  save();
  save();
  await until(() => seen.told.length === 2);
  await settled();
  expect([seen.runs, seen.most]).toEqual([2, 1]);
  expect(seen.told).toEqual([["shamble:content", { ok: true, words: "" }], ["shamble:content", { ok: true, words: "" }]]);
});

test("the page's ask and a save never run the tool at once, and each gets its own run's answer", async () => {
  const { seen, save, ask } = served(TAKEN, REFUSED, TAKEN);
  save();
  await until(() => seen.runs === 1);
  const asked = await Promise.all([ask(), ask({ "sec-fetch-site": "same-origin" })]);
  expect(asked).toEqual([[500, "the content tool refused the content: its words are in the dev server's output\n"], [200, '{"a": 1}']]);
  expect([seen.runs, seen.most, seen.told.length]).toEqual([3, 1, 1]);
  // Another site's page gets nothing, and starts nothing.
  expect((await ask({ "sec-fetch-site": "cross-site" }))[0]).toBe(403);
  expect(seen.runs).toBe(3);
});

test("a refusal reaches the page with the tool's words, cut, and the line goes on after it", async () => {
  const { seen, save } = served({ ok: false, words: "x".repeat(WORDS_MAX + 500) }, new Error("no cargo here"), REFUSED, TAKEN);
  for (let times = 0; times < 4; times += 1) {
    save();
    await until(() => seen.told.length > times);
  }
  expect(seen.told.map(([, { ok, words }]) => [ok, words.length > 100 ? words.length : words])).toEqual([[false, WORDS_MAX], [false, "no cargo here"], [false, REFUSED.words.trim()], [true, ""]]);
});

test("a server that closes begins no run for the save it heard last", async () => {
  const { seen, save, close } = served(TAKEN);
  save();
  close();
  await settled();
  expect(seen.runs).toBe(0);
});

test("the page says each answer in one short line, and a built page listens to nothing", () => {
  const lines = [];
  let heard;
  watchContent({ on: (event, hear) => (heard = [event, hear]) }, (line) => lines.push(line));
  expect(heard[0]).toBe("shamble:content");
  for (const saved of [{ ok: true, words: "" }, REFUSED, { ok: false, words: "y".repeat(900) }]) heard[1](saved);
  expect(lines).toEqual([
    "save 1: content saved and taken, reload the page to play it",
    "save 2: the content is refused: a byte, in weapons/smg.json, line 3 column 26, at damage · the match plays on",
    `save 3: ${"y".repeat(200)} · the match plays on`,
  ]);
  watchContent(undefined, () => lines.push("never"));
  expect(lines).toHaveLength(3);
});
