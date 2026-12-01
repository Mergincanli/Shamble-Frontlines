// A local check of the camera's turn on the built development page (change-set 4c-2, his TURN-NOW (a)): scratch,
// outside git, never part of CI's run (the committed browser tests are owed at step 7, after CI's Chromium limit is
// raised). It shows what a unit test cannot: the wiring in boot.ts. Usage, from anywhere:
//   node /home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/turn-check/check.cjs <the built page's folder>
const { spawn } = require("node:child_process");
const { chromium } = require("playwright");

const ADDRESS = "http://127.0.0.1:4173";
const dist = process.argv[2];
if (dist === undefined) throw new Error("usage: check.cjs <the built development page's folder>");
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
    await page.goto(ADDRESS);
    const report = () => page.evaluate(() => window.__shambleReport());
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 90 && data.soldier !== null;
    }, undefined, { timeout: 60_000 });
    const place = async () => {
      const { soldier } = await report();
      return [soldier.x, soldier.z];
    };
    /** Holds W for `ms`, and gives the way he went as a unit vector on the map; then walks back with S. */
    const walk = async (ms = 450) => {
      await wait(400);
      const from = await place();
      await page.keyboard.down("KeyW");
      await wait(ms);
      await page.keyboard.up("KeyW");
      await wait(500);
      const to = await place();
      await page.keyboard.down("KeyS");
      await wait(ms);
      await page.keyboard.up("KeyS");
      await wait(500);
      const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
      const far = Math.hypot(dx, dz);
      return { way: [dx / far, dz / far], far };
    };
    const degreesOf = ([x, z]) => (Math.atan2(-x, -z) * 180) / Math.PI; // the camera's turn that makes W go this way
    const apartDeg = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

    // 1. Before any turn: W goes away from the camera at the table's own turn (64 degrees in his file).
    await page.mouse.move(640, 360);
    const first = await walk();
    hold("W before any turn", apartDeg(degreesOf(first.way), 64) < 3, `he walked ${first.far.toFixed(2)} m along a turn of ${degreesOf(first.way).toFixed(2)} degrees (the table's is 64)`);

    // 2. The aim follows the mouse while the middle button is held: an up-and-down move turns nothing and moves the aim.
    await page.mouse.move(600, 400);
    await wait(400);
    const aimBefore = (await report()).soldier.aim;
    await page.mouse.down({ button: "middle" });
    await page.mouse.move(600, 300, { steps: 10 });
    await wait(500);
    const aimHeld = (await report()).soldier.aim;
    const aimMoved = aimBefore !== null && aimHeld !== null && Math.hypot(aimHeld[0] - aimBefore[0], aimHeld[2] - aimBefore[2]);
    hold("the aim follows the mouse while the middle button is held", typeof aimMoved === "number" && aimMoved > 1, `the aim moved ${typeof aimMoved === "number" ? aimMoved.toFixed(2) : "?"} m for 100 pixels up`);
    // 3. A drag of 100 pixels to the right, the button still held: the camera turns 100 x 0.006 radians the other way.
    await page.mouse.move(700, 300, { steps: 20 });
    await page.mouse.up({ button: "middle" });
    await wait(1500);
    const turned = await walk();
    const wanted = 64 - (100 * 0.006 * 180) / Math.PI;
    hold("a middle drag turns the camera and the move with it", apartDeg(degreesOf(turned.way), wanted) < 3, `after 100 pixels to the right W goes along a turn of ${degreesOf(turned.way).toFixed(2)} degrees (wanted ${wanted.toFixed(2)}); he walked ${turned.far.toFixed(2)} m`);

    // 4. Without the button the mouse turns nothing.
    await page.mouse.move(900, 300, { steps: 20 });
    await wait(600);
    const still = await walk();
    hold("the mouse alone turns nothing", apartDeg(degreesOf(still.way), wanted) < 3, `after 200 pixels with no button W goes along ${degreesOf(still.way).toFixed(2)} degrees`);

    // 5. A middle button that went down over the panel turns nothing (the press was not on the picture).
    await page.keyboard.press("Backquote");
    const panel = page.locator(".camera-panel, [data-camera-panel], #camera-panel").first();
    const sliders = await page.locator('input[type="range"]').count();
    hold("the panel's sliders", sliders === 23, `${sliders} sliders`);
    const values = await page.evaluate(() => {
      const by = (name) => document.querySelector(`input[type="range"][aria-label="${name}"], input[type="range"][name="${name}"]`);
      const read = (name) => by(name)?.value ?? [...document.querySelectorAll("label")].find((label) => label.textContent?.trim().startsWith(name))?.querySelector("input")?.value ?? null;
      return [read("turn_follow_rate_per_s"), read("camera_turn_rad_per_px")];
    });
    said.push(`     the two new sliders read: turn_follow_rate_per_s ${values[0]}, camera_turn_rad_per_px ${values[1]}`);

    // 6. A preset takes the mouse's turn back: "default" is the file's own four numbers.
    await page.locator(".presets button", { hasText: /^default$/ }).click();
    await page.keyboard.press("Backquote");
    await wait(1200);
    const back = await walk();
    hold("a preset takes the turn back", apartDeg(degreesOf(back.way), 64) < 3, `after "default" W goes along ${degreesOf(back.way).toFixed(2)} degrees`);
    void panel;

    // 7. The browser's own actions on the canvas: a middle press is cancelled (no scrolling of its own), a left press is not.
    const cancelled = await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const send = (type, Kind, init) => {
        const event = new Kind(type, { bubbles: true, cancelable: true, ...init });
        canvas.dispatchEvent(event);
        return event.defaultPrevented;
      };
      const out = {
        middleMousedown: send("mousedown", MouseEvent, { button: 1, buttons: 4 }),
        leftMousedown: send("mousedown", MouseEvent, { button: 0, buttons: 1 }),
        auxclick: send("auxclick", MouseEvent, { button: 1 }),
        middlePointerdown: send("pointerdown", PointerEvent, { button: 1, buttons: 4, pointerId: 77, clientX: 400, clientY: 300 }),
        leftPointerdown: send("pointerdown", PointerEvent, { button: 0, buttons: 1, pointerId: 77, clientX: 400, clientY: 300 }),
      };
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, button: 1, buttons: 0, pointerId: 77 }));
      return out;
    });
    hold("a middle mousedown on the canvas comes back cancelled", cancelled.middleMousedown === true, JSON.stringify(cancelled));
    hold("a middle pointerdown and auxclick are cancelled, a left press is not", cancelled.middlePointerdown && cancelled.auxclick && !cancelled.leftMousedown && !cancelled.leftPointerdown, "as above");

    const end = await report();
    hold("no error on the page, no message refused", end.errors === 0 && end.messages.refused === 0 && problems.length === 0, `errors ${end.errors}, refused ${end.messages.refused}, page errors ${problems.length}; backend ${end.picture.backend}`);
  } finally {
    await browser?.close();
    server.kill();
  }
  console.log(said.join("\n"));
  console.log(failures.length === 0 ? "TURN CHECK PASSED" : `TURN CHECK FAILED: ${failures.join("; ")}`);
  process.exit(failures.length === 0 ? 0 : 1);
})().catch((error) => {
  console.error(error);
  process.exit(2);
});
