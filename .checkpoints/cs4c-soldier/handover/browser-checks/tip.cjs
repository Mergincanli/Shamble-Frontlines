// A local check of the camera panel's plain words on the built development page (change-set 4c-2, his wish of
// 2026-12-01: a tooltip in plain words on a name, after the mouse has rested on it for 5 seconds): scratch, never
// part of CI's run (its browser test is owed at step 7).
//   node <this file> <the built development page's folder>
const { spawn } = require("node:child_process");
const { chromium } = require("playwright");

const ADDRESS = "http://127.0.0.1:4173";
const dist = process.argv[2];
if (dist === undefined) throw new Error("usage: tip.cjs <the built development page's folder>");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const failures = [];
const said = [];
const hold = (name, ok, detail) => {
  said.push(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
  if (!ok) failures.push(name);
};

(async () => {
  const server = spawn("node", ["serve.mjs"], { cwd: dist, stdio: "ignore" });
  let browser;
  try {
    for (let tries = 0; tries < 50; tries += 1) {
      try {
        if ((await fetch(ADDRESS)).ok) break;
      } catch {
        await wait(100);
      }
    }
    browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const problems = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    await page.goto(ADDRESS);
    const report = () => page.evaluate(() => window.__shambleReport());
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 90 && data.soldier !== null;
    }, undefined, { timeout: 60_000 });
    await page.mouse.move(500, 400);
    await page.keyboard.press("Backquote");
    await wait(300);
    const tip = () => page.evaluate(() => {
      const box = document.querySelector("#camera-panel .tip");
      if (box === null) return null;
      const at = box.getBoundingClientRect();
      return { hidden: box.hidden, text: box.textContent, left: at.left, top: at.top, bottom: at.bottom, right: at.right, shown: getComputedStyle(box).display !== "none" };
    });
    const nameBox = (name) => page.evaluate((wanted) => {
      const span = [...document.querySelectorAll("#camera-panel .row > span")].find((at) => at.textContent === wanted);
      const at = span.getBoundingClientRect();
      return { left: at.left, top: at.top, bottom: at.bottom, right: at.right, cursor: getComputedStyle(span).cursor };
    }, name);
    const over = async (name) => {
      const at = await nameBox(name);
      await page.mouse.move(at.left + 30, (at.top + at.bottom) / 2, { steps: 3 });
      return at;
    };

    // 1. One box, a child of the panel and of no row; no row keeps the browser's own quick tooltip.
    const shape = await page.evaluate(() => {
      const panel = document.querySelector("#camera-panel");
      const boxes = panel.querySelectorAll(".tip");
      return { boxes: boxes.length, parent: boxes[0]?.parentElement === panel, role: boxes[0]?.getAttribute("role"), titled: [...panel.querySelectorAll(".row")].filter((row) => row.hasAttribute("title")).length, rows: panel.querySelectorAll(".row").length, names: panel.querySelectorAll(".row > span").length };
    });
    hold("one box for the panel, and no row with the browser's own tooltip", shape.boxes === 1 && shape.parent && shape.role === "tooltip" && shape.titled === 0 && shape.rows === 23 && shape.names === 23, JSON.stringify(shape));

    // 2. Nothing after 3 seconds on a name; his example's text after 5.5, under the name and inside the window.
    const at = await over("dead_zone_x");
    await wait(3000);
    const early = await tip();
    await wait(2500);
    const late = await tip();
    hold("no box after 3 seconds on a name", early !== null && early.hidden && !early.shown, JSON.stringify(early));
    hold("the name's plain words after 5.5 seconds, under the name", late !== null && !late.hidden && late.shown && late.text.startsWith("How far the mouse may move left or right") && Math.abs(late.left - at.left) < 1 && late.top >= at.bottom && late.top - at.bottom < 8 && late.right <= 1280, `${JSON.stringify(late)} against the name's ${JSON.stringify(at)}`);
    hold("the name asks for help with its cursor", at.cursor === "help", at.cursor);

    // 3. Gone when the mouse leaves the name.
    await page.mouse.move(500, 400, { steps: 3 });
    await wait(200);
    const left = await tip();
    hold("gone when the mouse leaves the name", left.hidden && !left.shown, JSON.stringify(left));

    // 4. A hover shorter than the 5 seconds brings nothing, also later.
    await over("height_m");
    await wait(2500);
    await page.mouse.move(500, 400, { steps: 3 });
    await wait(3500);
    const short = await tip();
    hold("a hover of 2.5 seconds brings nothing, also 3.5 seconds after it", short.hidden, JSON.stringify(short));

    // 5. Another name, another text; the last row's box stands above its name when the window ends below it.
    await page.setViewportSize({ width: 1280, height: 420 });
    await page.evaluate(() => document.querySelector("#camera-panel").scrollTo(0, 100000));
    await wait(200);
    const names = await page.evaluate(() => [...document.querySelectorAll("#camera-panel .row > span")].map((span) => span.textContent));
    const last = names[names.length - 1];
    const lastAt = await over(last);
    await wait(5500);
    const low = await tip();
    hold("the last name's box stays inside a short window", low !== null && !low.hidden && low.bottom <= 420 && low.top >= 0 && low.text.length > 20, `${last}: ${JSON.stringify(low)} against the name's ${JSON.stringify(lastAt)}`);

    // 6. Gone when the panel scrolls, and gone with the panel: a hover that waits when it hides brings nothing later.
    await page.evaluate(() => document.querySelector("#camera-panel").scrollTo(0, 0));
    await wait(200);
    const scrolled = await tip();
    hold("gone when the panel scrolls", scrolled.hidden, JSON.stringify(scrolled));
    await page.setViewportSize({ width: 1280, height: 720 });
    await over("distance_m");
    await wait(2000);
    await page.keyboard.press("Backquote");
    await wait(4500);
    await page.keyboard.press("Backquote");
    await wait(300);
    const hid = await tip();
    hold("a hover that waited when the panel hid brings nothing after it shows again", hid.hidden, JSON.stringify(hid));

    // 7. Every name has its own text (read by hovering three more, each for the full wait).
    const texts = new Set();
    for (const name of ["look_height_m", "look_ahead_min_m", "camera_turn_rad_per_px"]) {
      await page.mouse.move(500, 400, { steps: 2 });
      await over(name);
      await wait(5400);
      const now = await tip();
      if (now !== null && !now.hidden) texts.add(now.text);
    }
    hold("three more names, three more texts", texts.size === 3, JSON.stringify([...texts].map((text) => text.slice(0, 40))));

    const end = await report();
    hold("no error on the page, no message refused", end.errors === 0 && end.messages.refused === 0 && problems.length === 0, `errors ${end.errors}, refused ${end.messages.refused}, page errors ${JSON.stringify(problems)}`);
  } finally {
    await browser?.close();
    server.kill();
  }
  console.log(said.join("\n"));
  console.log(failures.length === 0 ? "TIP CHECK PASSED" : `TIP CHECK FAILED: ${failures.join("; ")}`);
  process.exit(failures.length === 0 ? 0 : 1);
})().catch((error) => {
  console.error(error);
  process.exit(2);
});
