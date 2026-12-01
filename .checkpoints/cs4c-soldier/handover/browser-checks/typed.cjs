// A local check of the camera panel's typed values on the built development page (change-set 4c-2, his wish of
// 2026-11-30): scratch, outside git, never part of CI's run (its browser tests are owed at step 7). Usage:
//   node /home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/turn-check/typed.cjs <the built page's folder>
const { spawn } = require("node:child_process");
const { chromium } = require("playwright");

const ADDRESS = "http://127.0.0.1:4173";
const dist = process.argv[2];
if (dist === undefined) throw new Error("usage: typed.cjs <the built development page's folder>");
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
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    const problems = [];
    page.on("pageerror", (error) => problems.push(String(error)));
    await page.goto(ADDRESS);
    const report = () => page.evaluate(() => window.__shambleReport());
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 90 && data.soldier !== null;
    }, undefined, { timeout: 60_000 });
    await page.mouse.move(640, 360);
    await page.keyboard.press("Backquote");
    const panel = page.locator("#camera-panel");
    const slider = (name) => panel.getByLabel(name, { exact: true });
    const shows = (name) => slider(name).locator("xpath=following-sibling::output[1]");
    const box = (name) => panel.getByLabel(`${name}, typed`, { exact: true });
    const text = async (name) => (await shows(name).textContent()) ?? "";
    const copied = async () => {
      await panel.getByRole("button", { name: /^Cop/ }).click();
      return JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
    };
    /** Clicks a value, types `keys` over it and ends with `last` ("Enter", "Escape" or a click on the picture). */
    const type = async (name, keys, last = "Enter") => {
      await shows(name).click();
      await box(name).fill(keys);
      if (last === "leave") await page.mouse.click(400, 500);
      else await page.keyboard.press(last);
      await wait(150);
    };

    // 1. A click on a value puts a text box in its place, the value in it and selected; Escape drops it.
    const first = await text("height_m");
    await shows("height_m").click();
    const opened = { value: await box("height_m").inputValue(), focused: await box("height_m").evaluate((el) => document.activeElement === el), hidden: await shows("height_m").isHidden() };
    await page.keyboard.press("Escape");
    hold("a click opens the box with the value, Escape drops it", opened.value === first && opened.focused && opened.hidden && (await box("height_m").count()) === 0 && (await text("height_m")) === first, `${JSON.stringify(opened)}; after Escape the value is ${await text("height_m")}`);

    // 2. A number with a decimal comma, Enter: the value, the slider, the copied text and the camera follow.
    const aimBefore = (await report()).soldier.aim;
    await type("height_m", "30,5");
    await wait(1500);
    const aimAfter = (await report()).soldier.aim;
    const moved = aimBefore && aimAfter ? Math.hypot(aimAfter[0] - aimBefore[0], aimAfter[2] - aimBefore[2]) : -1;
    hold("a typed number with a comma is taken", (await text("height_m")) === "30.5" && (await slider("height_m").inputValue()) === "30.5" && (await copied()).height_m === 30.5 && moved > 0.5, `shows ${await text("height_m")}, slider ${await slider("height_m").inputValue()}, copied ${(await copied()).height_m}; the aim under the still cursor moved ${moved.toFixed(2)} m`);
    const focusBack = await page.evaluate(() => document.activeElement === document.body);
    hold("after Enter the keys are the game's again", focusBack, `the focus is on the page's body: ${focusBack}`);

    // 3. Past an end: held at the end. Between two steps: kept as typed.
    await type("height_m", "500");
    const high = await text("height_m");
    await type("height_m", "24.55");
    hold("a number past an end is held at the end; one between steps stays", high === "120.0" && (await text("height_m")) === "24.55" && (await copied()).height_m === 24.55, `500 shows ${high}; 24.55 shows ${await text("height_m")}`);

    // 4. A text that is no number changes nothing, and the old value shows again.
    for (const bad of ["abc", "1,2,3", "", "1e3", "auto"]) {
      await type("height_m", bad);
      hold(`"${bad}" changes nothing`, (await text("height_m")) === "24.55" && (await box("height_m").count()) === 0, `the value shows ${await text("height_m")}`);
    }

    // 5. Leaving the box takes the text, as Enter does.
    await type("distance_m", "40", "leave");
    hold("leaving the box takes the text", (await text("distance_m")) === "40.0" && (await copied()).distance_m === 40, `distance_m shows ${await text("distance_m")}`);

    // 6. The angle: a typed number unticks auto, the typed word ticks it again.
    const auto = panel.getByRole("checkbox");
    await type("angle_override_deg", "37,5");
    const held = { shows: await text("angle_override_deg"), auto: await auto.isChecked(), copied: (await copied()).angle_override_deg, sliderOff: await slider("angle_override_deg").isDisabled() };
    await type("angle_override_deg", "auto");
    const word = { shows: await text("angle_override_deg"), auto: await auto.isChecked(), copied: (await copied()).angle_override_deg };
    hold("the angle takes a typed number and the typed word", held.shows === "37.5" && !held.auto && held.copied === 37.5 && !held.sliderOff && word.shows === "auto" && word.auto && word.copied === "auto", `${JSON.stringify(held)} then ${JSON.stringify(word)}`);

    // 7. Keys typed in the box are the box's: "w" does not walk him, and a backquote does not hide the panel.
    const stood = (await report()).soldier;
    const made = (await report()).presses.made;
    await shows("turn_deg").click();
    await page.keyboard.down("KeyW");
    await wait(500);
    await page.keyboard.up("KeyW");
    await page.keyboard.press("Backquote");
    await wait(200);
    const after = await report();
    const typedText = await box("turn_deg").inputValue();
    const stillShown = await panel.isVisible();
    await page.keyboard.press("Escape");
    hold("keys typed in the box never reach the soldier", after.soldier.x === stood.x && after.soldier.z === stood.z && after.presses.made === made, `he stands at ${after.soldier.x.toFixed(2)}, ${after.soldier.z.toFixed(2)}; presses made ${after.presses.made} (before: ${made})`);
    hold("a backquote typed in the box does not hide the panel", stillShown && typedText.includes("w") && typedText.includes("`"), `the box holds ${JSON.stringify(typedText)}; the panel is shown: ${stillShown}`);

    // 8. With no box open the keys are the game's: W walks him, and a backquote hides the panel.
    await page.mouse.click(400, 500);
    await page.keyboard.down("KeyW");
    await wait(500);
    await page.keyboard.up("KeyW");
    await wait(400);
    const walked = (await report()).soldier;
    await page.keyboard.press("Backquote");
    hold("outside the box the keys are the game's", Math.hypot(walked.x - stood.x, walked.z - stood.z) > 1 && (await panel.isHidden()), `he walked ${Math.hypot(walked.x - stood.x, walked.z - stood.z).toFixed(2)} m; the panel is hidden: ${await panel.isHidden()}`);

    const end = await report();
    hold("no error on the page, no message refused", end.errors === 0 && end.messages.refused === 0 && problems.length === 0, `errors ${end.errors}, refused ${end.messages.refused}, page errors ${problems.length}`);
  } finally {
    await browser?.close();
    server.kill();
  }
  console.log(said.join("\n"));
  console.log(failures.length === 0 ? "TYPED CHECK PASSED" : `TYPED CHECK FAILED: ${failures.join("; ")}`);
  process.exit(failures.length === 0 ? 0 : 1);
})().catch((error) => {
  console.error(error);
  process.exit(2);
});
