// A one-off check on the real page for NC-1 / EA-H2 (never committed; outside git): after a keep, does the figure's
// turn come to the server's facing while he stands? The engine seat's sequence, with the specs' own way of holding
// the ray the server hears (packages/e2e/tests/skeleton/report.ts, `watch` and `holdRay`, copied here in small):
//   1. the cursor far to his left: the server's facing and the figure's turn agree;
//   2. the ray the server hears is held there; the cursor goes far to his right: the figure follows, the server stays;
//   3. the cursor goes onto his feet (inside the close aim): the page keeps the right facing;
//   4. the hold is let go: the server hears the cursor at his feet, inside its close aim too, and keeps the left one.
// Then, for three seconds, the report's server facing against the drawn turn. On 4be2b41a's build they stay apart.
//
//   node latch-check.cjs <a development build> [how many rounds]
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const dist = process.argv[2];
const rounds = Number(process.argv[3] ?? 3);
const PORT = 4198;
const WIDTH = 1100;
const HEIGHT = 700;
const PIXELS = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/pixels.json";
const SERVE = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/dist-development/serve.mjs";
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const flat = (aim, feet) => Math.hypot(aim[0] - feet.x, aim[2] - feet.z);

(async () => {
  if (dist === undefined || !fs.existsSync(path.join(dist, "content.json"))) throw new Error("usage: latch-check.cjs <a development build> [rounds]");
  const feet = JSON.parse(fs.readFileSync(PIXELS, "utf8"))["near-feet"];
  const serve = await import(SERVE);
  const server = serve.createServer({ root: dist });
  await serve.listen(server, PORT);
  const browser = await chromium.launch();
  const errors = [];
  let apart = 0;
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.addInitScript(() => {
      window.__holdRay = false;
      window.__sentRay = null;
      const send = Worker.prototype.postMessage;
      Worker.prototype.postMessage = function (message, transfer) {
        let sent = message;
        if (message !== null && typeof message === "object" && message.type === "input") {
          const held = window.__holdRay ? window.__sentRay : null;
          if (held === null) window.__sentRay = [message.ox, message.oy, message.oz, message.dx, message.dy, message.dz];
          else sent = { ...message, ox: held[0], oy: held[1], oz: held[2], dx: held[3], dy: held[4], dz: held[5] };
        }
        send.call(this, sent, Array.isArray(transfer) ? transfer : []);
      };
    });
    await page.goto(`http://127.0.0.1:${PORT}/`);
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 60 && data.soldier !== null && data.soldier.grounded;
    }, null, { timeout: 90000 });
    const read = () => page.evaluate(() => window.__shambleReport());
    const hold = (on) => page.evaluate((held) => { window.__holdRay = held; }, on);
    const agree = (data) => data.soldier !== null && data.drawnOwnTurn !== null && Math.fround(data.soldier.facing) === data.drawnOwnTurn;
    const left = [WIDTH * 0.25, HEIGHT * 0.6];
    const right = [WIDTH * 0.75, HEIGHT * 0.6];
    for (let round = 1; round <= rounds; round += 1) {
      await hold(false);
      await page.mouse.move(left[0], left[1]);
      await pause(2500);
      const heard = await read();
      if (!agree(heard)) throw new Error(`round ${round}: with the cursor far to his left the server's facing ${heard.soldier?.facing} is not the drawn turn ${heard.drawnOwnTurn}`);
      await hold(true);
      await page.mouse.move(right[0], right[1]);
      await pause(1500);
      const swung = await read();
      await page.mouse.move(feet.x, feet.y);
      await pause(1500);
      const kept = await read();
      await hold(false);
      const reads = [];
      for (let at = 0; at < 6; at += 1) {
        await pause(500);
        reads.push(await read());
      }
      const last = reads.at(-1);
      const near = last.soldier.aim === null ? Number.NaN : flat(last.soldier.aim, last.soldier);
      const same = agree(last);
      if (!same) apart += 1;
      console.log(
        `round ${round}: left, both ${heard.soldier.facing.toFixed(4)}; cursor right, held: drawn ${swung.drawnOwnTurn.toFixed(4)}, server ${swung.soldier.facing.toFixed(4)}; ` +
          `cursor on his feet, held: drawn ${kept.drawnOwnTurn.toFixed(4)}, server ${kept.soldier.facing.toFixed(4)}; let go, 3 s on: the server's aim ${near.toFixed(3)} m from him, ` +
          `server ${last.soldier.facing.toFixed(6)}, drawn ${last.drawnOwnTurn.toFixed(6)}: ${same ? "the same to the 32 bits" : `APART by ${(((last.drawnOwnTurn - last.soldier.facing) * 180) / Math.PI).toFixed(2)} degrees`}` +
          `; the six reads' drawn turns ${reads.map((data) => data.drawnOwnTurn.toFixed(4)).join(" ")}`,
      );
      if (!(near < 0.3)) throw new Error(`round ${round}: the server's aim is ${near} m from him: the cursor is not inside the close aim`);
    }
    // Walk, then stop, the cursor at his feet all the while (the ruling's condition 4): while he walks the server's
    // centre is ahead of where he is drawn, so the aim by his drawn feet can lie outside the server's close aim and
    // turn him there; the page keeps. At the stop the two aims meet and the page takes the server's facing: the
    // settle, measured here as the drawn turn's change from the key's release to three seconds on.
    const degrees = (a, b) => {
      const d = ((((a - b) * 180) / Math.PI + 540) % 360) - 180;
      return Math.abs(d);
    };
    await hold(false);
    for (const key of ["KeyD", "KeyW", "KeyA", "KeyS"]) {
      await page.mouse.move(left[0], left[1]);
      await pause(1500);
      await page.mouse.move(feet.x, feet.y);
      await pause(800);
      const stood = await read();
      await page.keyboard.down(key);
      let most = 0;
      for (let at = 0; at < 15; at += 1) {
        await pause(100);
        const data = await read();
        most = Math.max(most, degrees(data.drawnOwnTurn, data.soldier.facing));
      }
      const walking = await read();
      await page.keyboard.up(key);
      // Every drawn frame for three seconds from the release: the time, the drawn turn, the server's facing.
      const series = await page.evaluate(
        () =>
          new Promise((done) => {
            const out = [];
            const start = performance.now();
            const step = () => {
              const data = window.__shambleReport();
              out.push([performance.now() - start, data.drawnOwnTurn, data.soldier.facing]);
              if (performance.now() - start < 3000) requestAnimationFrame(step);
              else done(out);
            };
            requestAnimationFrame(step);
          }),
      );
      const last = await read();
      const same = agree(last);
      if (!same) apart += 1;
      // The frame the two first agree at and stay agreed from, and the drawn turn's step into it (the settle); and
      // the largest step between two frames anywhere after the release.
      let from = series.length;
      while (from > 0 && Math.fround(series[from - 1][2]) === series[from - 1][1]) from -= 1;
      const settle = from > 0 && from < series.length ? degrees(series[from][1], series[from - 1][1]) : 0;
      let step = 0;
      for (let at = 1; at < series.length; at += 1) step = Math.max(step, degrees(series[at][1], series[at - 1][1]));
      console.log(
        `walk ${key}: standing, drawn ${stood.drawnOwnTurn.toFixed(4)}, server ${stood.soldier.facing.toFixed(4)}; walking 1.5 s, the two apart by at most ${most.toFixed(2)} degrees ` +
          `(at the release drawn ${walking.drawnOwnTurn.toFixed(4)}, server ${walking.soldier.facing.toFixed(4)}); stopped, 3 s on: drawn ${last.drawnOwnTurn.toFixed(6)}, server ${last.soldier.facing.toFixed(6)}: ` +
          `${same ? "the same to the 32 bits" : "APART"}; ${series.length} frames read; the two agree from ${from < series.length ? `${Math.round(series[from][0])} ms` : "never"} after the release on, ` +
          `the drawn turn's step into that frame (the settle) ${settle.toFixed(2)} degrees; the largest step between two frames after the release ${step.toFixed(2)} degrees`,
      );
    }
    const end = await read();
    console.log(`errors ${end.errors}, refused ${end.messages.refused}, older posts ${end.olderPosts}, wrong keys ${end.wrongKeys}; page errors ${JSON.stringify(errors)}`);
    console.log(apart === 0 ? `ALL ${rounds} ROUNDS: the figure's turn came to the server's facing` : `${apart} OF ${rounds} ROUNDS: the figure's turn and the server's facing stayed apart`);
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
  process.exit(apart === 0 ? 0 : 1);
})().catch((error) => {
  console.error(error);
  process.exit(2);
});
