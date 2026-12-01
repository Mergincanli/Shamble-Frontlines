// A local check of the camera panel's yellow names on the built development page (change-set 4c-2, his wish of
// 2026-11-30 and his YELLOW (c)): scratch, outside git, never part of CI's run (its browser test is owed at step 7).
//   node /home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/turn-check/yellow.cjs <the built page's folder>
const { spawn } = require("node:child_process");
const { chromium } = require("playwright");

const ADDRESS = "http://127.0.0.1:4173";
const dist = process.argv[2];
if (dist === undefined) throw new Error("usage: yellow.cjs <the built development page's folder>");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const failures = [];
const said = [];
const hold = (name, ok, detail) => {
  said.push(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
  if (!ok) failures.push(name);
};
const sorted = (list) => [...list].sort();
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const ALWAYS = ["height_m", "distance_m", "turn_deg", "lens_vertical_fov_deg", "look_ahead_base_m", "look_height_m"];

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
    await page.goto(ADDRESS);
    const report = () => page.evaluate(() => window.__shambleReport());
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 90 && data.soldier !== null;
    }, undefined, { timeout: 60_000 });
    // The cursor on the picture's left half, clear of the panel (top right) and inside the dead zone.
    await page.mouse.move(500, 400);
    await page.keyboard.press("Backquote");
    const lit = () => page.evaluate(() => [...document.querySelectorAll("#camera-panel .row > span.in-use")].map((span) => span.textContent));
    const colour = (name) => page.evaluate((wanted) => {
      const span = [...document.querySelectorAll("#camera-panel .row > span")].find((at) => at.textContent === wanted);
      return span ? getComputedStyle(span).color : null;
    }, name);

    // 1. At rest, at his values: the six that are always in use and the look-ahead's near end, which holds it.
    await wait(2500);
    const rest = await lit();
    hold("at rest", same(rest, [...ALWAYS, "look_ahead_min_m"]), JSON.stringify(rest));
    const legend = await page.locator("#camera-panel .legend").textContent();
    hold("the legend and the colour", legend === "A name is yellow while its number is in use." && (await colour("height_m")) === "rgb(255, 216, 74)" && (await colour("dead_zone_y")) !== "rgb(255, 216, 74)", `legend ${JSON.stringify(legend)}; height_m ${await colour("height_m")}; dead_zone_y ${await colour("dead_zone_y")}`);

    // 2. His example: the cursor to the screen's top edge. While the push eases, its rate is in use; settled, the
    // far end holds the look-ahead and the forward range stays in use (his (c)).
    await page.mouse.move(500, 2, { steps: 4 });
    await wait(120);
    const easing = await lit();
    // Waits on a slow machine too: frames longer than the camera's longest step ease less than the clock says.
    await wait(10000);
    const top = await lit();
    hold("the top edge, while the push eases", ["dead_zone_y", "edge_push_rate_per_s", "look_forward_range_m", "look_ahead_gain", "camera_shift_forward_m"].every((name) => easing.includes(name)), JSON.stringify(easing));
    hold("the top edge, settled", same(top, [...ALWAYS, "dead_zone_y", "look_ahead_gain", "look_forward_range_m", "look_ahead_max_m", "camera_shift_forward_m"]), JSON.stringify(top));

    // 3. Back to the middle: after the push has eased out and the 0.2 s hold, the rest set again.
    await page.mouse.move(500, 400, { steps: 4 });
    await wait(10000);
    const again = await lit();
    hold("back in the middle", same(again, rest), JSON.stringify(again));

    // 4. The left edge: the sideways numbers.
    await page.mouse.move(2, 400, { steps: 4 });
    await wait(10000);
    const left = await lit();
    hold("a side edge", same(left, [...ALWAYS, "dead_zone_x", "look_side_max_m", "camera_shift_side_m", "look_ahead_min_m"]), JSON.stringify(left));
    await page.mouse.move(500, 400, { steps: 4 });
    await wait(10000);

    // 5. Walking: the two follow rates, and they rest again after he stops.
    await page.keyboard.down("KeyW");
    await wait(900);
    const walking = await lit();
    await page.keyboard.up("KeyW");
    await wait(4000);
    const stopped = await lit();
    hold("the follow rates while he walks", walking.includes("camera_follow_rate_per_s") && walking.includes("look_follow_rate_per_s") && same(stopped, rest), `walking ${JSON.stringify(walking.filter((name) => name.includes("follow")))}; stopped ${JSON.stringify(stopped)}`);

    // 6. A drag with the middle button: the turn's two numbers, and none of them once it has eased.
    await page.mouse.down({ button: "middle" });
    await page.mouse.move(560, 400, { steps: 12 });
    const dragging = await lit();
    await page.mouse.up({ button: "middle" });
    await wait(3500);
    const turned = await lit();
    hold("the turn's numbers during a middle drag", dragging.includes("camera_turn_rad_per_px") && dragging.includes("turn_follow_rate_per_s") && !turned.includes("camera_turn_rad_per_px") && !turned.includes("turn_follow_rate_per_s"), `dragging ${JSON.stringify(dragging.filter((name) => name.includes("turn")))}; after ${JSON.stringify(turned.filter((name) => name.includes("turn_")))}`);

    // 7. The angle as a number: its name joins; the word again: it leaves.
    await page.locator("#camera-panel").getByRole("checkbox").uncheck();
    await wait(600);
    const angled = await lit();
    await page.locator("#camera-panel").getByRole("checkbox").check();
    await wait(600);
    hold("the angle held by a number", angled.includes("angle_override_deg") && !(await lit()).includes("angle_override_deg"), `with a number: ${angled.includes("angle_override_deg")}`);

    // 8. Hidden and shown again: the marks are right again at once after the panel returns. (The "auto" box lies
    // at the screen's top right, past both dead zones: the cursor goes back to the picture's middle first.)
    await page.mouse.move(500, 400, { steps: 4 });
    await wait(10000);
    await page.keyboard.press("Backquote");
    await wait(500);
    await page.keyboard.press("Backquote");
    await wait(800);
    const back = await lit();
    hold("after hiding and showing the panel", same(back, rest), JSON.stringify(back));

    const end = await report();
    hold("no error on the page, no message refused", end.errors === 0 && end.messages.refused === 0 && problems.length === 0, `errors ${end.errors}, refused ${end.messages.refused}, page errors ${problems.length}`);
  } finally {
    await browser?.close();
    server.kill();
  }
  console.log(said.join("\n"));
  console.log(failures.length === 0 ? "YELLOW CHECK PASSED" : `YELLOW CHECK FAILED: ${failures.join("; ")}`);
  process.exit(failures.length === 0 ? 0 : 1);
})().catch((error) => {
  console.error(error);
  process.exit(2);
});
