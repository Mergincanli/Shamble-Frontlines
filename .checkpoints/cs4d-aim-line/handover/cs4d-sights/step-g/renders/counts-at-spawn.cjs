// A one-off reading for step g (never committed): the built development page's render counts at the spawn, before
// he aims, while he aims and after he lets go.
//   node counts-at-spawn.cjs <built page's folder>
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");

const dist = process.argv[2];
const PORT = 4198;

(async () => {
  const server = spawn("node", ["serve.mjs", String(PORT)], { cwd: dist, stdio: "ignore" });
  await new Promise((done) => setTimeout(done, 800));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${PORT}/`);
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 90 && data.soldier !== null && data.soldier.grounded;
    }, null, { timeout: 60000 });
    const read = async (what) => {
      await new Promise((done) => setTimeout(done, 1500));
      const data = await page.evaluate(() => window.__shambleReport());
      console.log(what, JSON.stringify(data.counters), "aiming", data.soldier.aiming, "aim", JSON.stringify(data.soldier.aim), "errors", data.errors);
    };
    await read("before he aims:");
    const at = { x: 640, y: 640 };
    await page.mouse.move(at.x, at.y);
    console.log("the cursor is over", await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id, [at.x, at.y]));
    await read("the cursor on the picture, not aiming:");
    // The frames' own times around the first aim: every frame's length from two seconds before the press on.
    await page.evaluate(() => {
      window.__frames = [];
      let last = performance.now();
      const tick = (now) => {
        window.__frames.push([now, now - last, window.__shambleReport().soldier?.aiming === true ? 1 : 0, window.__shambleReport().counters.programs]);
        last = now;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await new Promise((done) => setTimeout(done, 2500));
    await page.mouse.down({ button: "right" });
    await new Promise((done) => setTimeout(done, 1500));
    const frames = await page.evaluate(() => window.__frames);
    const firstWith = frames.findIndex((frame) => frame[3] > 6);
    const before = frames.slice(1, firstWith - 1).map((frame) => frame[1]).sort((a, b) => a - b);
    console.log("frames before the line's first draw:", before.length, "median ms", before[Math.floor(before.length / 2)], "longest ms", before.at(-1));
    console.log("the frames around the first draw (ms, aiming, programs):", JSON.stringify(frames.slice(Math.max(0, firstWith - 3), firstWith + 4).map((frame) => [Number(frame[1].toFixed(1)), frame[2], frame[3]])));
    await read("while he aims:");
    await page.mouse.up({ button: "right" });
    await read("after he lets go:");
  } finally {
    await browser.close();
    server.kill();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
