// A one-off render for step g (never committed): the built development page with its soldier put in front of the
// test scene's thin wall and the camera turned to look across it, aiming at the floor beyond the wall. The bundle the
// page fetches is changed on its way in (the spawn's place and the camera's turn), nothing on disk.
//   node render-thin-wall.cjs <built page's folder> <as-built | depth-on>
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const dist = process.argv[2];
const variant = process.argv[3] ?? "as-built";
const PORT = 4199;
const SHOTS = {
  "as-built": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/step-g/thin-wall-as-built.png",
  "depth-on": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/step-g/thin-wall-depth-on.png",
};
const REST = {
  "as-built": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/step-g/thin-wall-not-aiming.png",
  "depth-on": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/step-g/thin-wall-not-aiming-depth-on.png",
};

function bundleText() {
  const original = fs.readFileSync(path.join(dist, "content.json"), "utf8");
  const bundle = JSON.parse(original);
  const again = `${JSON.stringify(bundle, null, 2)}\n`;
  if (again !== original) throw new Error("the bundle's own form is not two-space JSON: change it another way");
  const swap = (name, from, to) => {
    const file = bundle.files.find((entry) => entry.path === name);
    if (!file.text.includes(from)) throw new Error(`${name} holds no ${JSON.stringify(from)}`);
    file.text = file.text.replace(from, to);
  };
  swap("maps/test-scene.json", '"at": [\n        -20,\n        0,\n        -0.9\n      ]', '"at": [\n        26,\n        0,\n        7\n      ]');
  swap("camera/follow.json", '"turn_deg": 64,', '"turn_deg": -90,');
  return `${JSON.stringify(bundle, null, 2)}\n`;
}

(async () => {
  const server = spawn("node", ["serve.mjs", String(PORT)], { cwd: dist, stdio: "ignore" });
  await new Promise((done) => setTimeout(done, 800));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    const body = bundleText();
    await page.route("**/content.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body }));
    if (variant === "depth-on") {
      // The same page with the plain lines' depth test left on: what "drawn over the scene" changes.
      let swapped = 0;
      await page.route("**/*.js", async (route) => {
        const response = await route.fetch();
        const text = await response.text();
        const changed = text.replace(/vertexColors:!0,depthTest:!1,depthWrite:!1/g, () => ((swapped += 1), "vertexColors:!0,depthTest:!0,depthWrite:!1"));
        await route.fulfill({ response, body: changed });
      });
      page.on("load", () => console.log("depth-on swaps:", swapped));
    }
    await page.goto(`http://127.0.0.1:${PORT}/`);
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 60 && data.soldier !== null && data.soldier.grounded;
    }, null, { timeout: 60000 });
    await page.evaluate(() => {
      for (const id of ["overlay", "notice"]) {
        const element = document.getElementById(id);
        if (element !== null) element.style.visibility = "hidden";
      }
    });
    const read = () => page.evaluate(() => window.__shambleReport());
    const first = await read();
    console.log("soldier", JSON.stringify(first.soldier), "yaw", first.cameraYaw, "backend", first.picture.backend);
    const size = page.viewportSize();
    const x = size.width / 2;
    await page.mouse.move(x, size.height * 0.8);
    await new Promise((done) => setTimeout(done, 2500));
    await page.screenshot({ path: REST[variant] });
    await page.mouse.down({ button: "right" });
    let chosen = null;
    for (let share = 0.9; share >= 0.06; share -= 0.04) {
      const y = Math.round(size.height * share);
      await page.mouse.move(x, y);
      await new Promise((done) => setTimeout(done, 1200));
      const now = await read();
      const aim = now.soldier?.aim ?? null;
      const over = await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.id, [x, y]);
      console.log("y", y, "over", over, "aiming", now.soldier?.aiming, "aim", JSON.stringify(aim), "facing", now.soldier?.facing);
      if (aim !== null && aim[1] < 0.01 && aim[0] > 34.5 && aim[0] < 39) {
        chosen = y;
        break;
      }
    }
    console.log("chosen y", chosen);
    await new Promise((done) => setTimeout(done, 2500));
    const last = await read();
    console.log("at the shot: soldier", JSON.stringify(last.soldier), "counters", JSON.stringify(last.counters), "errors", last.errors);
    await page.screenshot({ path: SHOTS[variant] });
    await page.mouse.up({ button: "right" });
    console.log("page errors:", JSON.stringify(errors));
  } finally {
    await browser.close();
    server.kill();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
