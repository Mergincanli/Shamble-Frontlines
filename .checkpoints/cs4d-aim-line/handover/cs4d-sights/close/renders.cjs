// The close's before-and-after renders for the aim line (never committed; outside git). Two passes:
//
//   node renders.cjs find <the head's development build>
//     For each scene: the page with its soldier put where the scene says and the camera turned (the bundle the page
//     fetches is changed on its way in, nothing on disk), the cursor moved along the picture's middle until the
//     page's own report says the aim is where the scene wants it. Writes the cursor's place of each scene to
//     PIXELS, and prints what the report says at the shot (his place, his aim, his facing, the drawn segments).
//
//   node renders.cjs shoot <a production build> <before | after>
//     The players' page (no report in it), the same bundle changes, the same cursor places, the same waits; one
//     picture a scene at deviceScaleFactor 2. "before" is main's build, "after" the head's.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const pass = process.argv[2];
const dist = process.argv[3];
const side = process.argv[4] ?? "after";
const PORT = 4197;
const WIDTH = 1100;
const HEIGHT = 700;
const PIXELS = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/pixels.json";
const SERVE = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/dist-development/serve.mjs";
// Every picture this script writes, by its full path.
const SHOTS = {
  before: {
    "street-rest": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-street-rest.png",
    "street-aim": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-street-aim.png",
    window: "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-window.png",
    "thin-wall": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-thin-wall.png",
    "cover-wall-top": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-cover-wall-top.png",
    roof: "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-roof.png",
    "steep-side": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-steep-side.png",
    "near-feet": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-near-feet.png",
    "cover-wall-over": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-cover-wall-over.png",
    "raised-dive": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-raised-dive.png",
    "raised-level": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-raised-level.png",
    "raised-dive-far": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/before-raised-dive-far.png",
  },
  after: {
    "street-rest": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-street-rest.png",
    "street-aim": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-street-aim.png",
    window: "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-window.png",
    "thin-wall": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-thin-wall.png",
    "cover-wall-top": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-cover-wall-top.png",
    roof: "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-roof.png",
    "steep-side": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-steep-side.png",
    "near-feet": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-near-feet.png",
    "cover-wall-over": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-cover-wall-over.png",
    "raised-dive": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-raised-dive.png",
    "raised-level": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-raised-level.png",
    "raised-dive-far": "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/after-raised-dive-far.png",
  },
};

const flat = (aim, feet) => Math.hypot(aim[0] - feet.x, aim[2] - feet.z);
// Each scene: where he stands, the camera's turn in degrees (0 looks north, toward smaller z; 90 looks west), and the
// aim the scene wants, by the page's own report. `rest` also takes a picture before the button is pressed.
const SCENES = [
  { name: "street-aim", rest: "street-rest", at: [-20, 0, -0.9], turn: 64, want: (aim, feet) => aim[1] < 0.01 && flat(aim, feet) > 6 && flat(aim, feet) < 12 },
  { name: "window", at: [66, 0, 17], turn: 0, want: (aim) => aim[1] < 0.01 && aim[2] > 8 && aim[2] < 12.4 && aim[0] > 65.7 && aim[0] < 66.3 },
  { name: "thin-wall", at: [26, 0, 7], turn: -90, want: (aim) => aim[1] < 0.01 && aim[0] > 34.5 && aim[0] < 39 },
  // The wall's top is 0.45 m deep, a few pixels from here: a fine scan across it (its near face lies at share 0.54).
  { name: "cover-wall-top", at: [-4.5, 0, 7.5], turn: 0, from: 0.56, to: 0.5, step: 0.003, want: (aim) => aim[1] > 0.995 && aim[1] < 1.02 && aim[2] > 3.02 && aim[2] < 3.43 },
  { name: "roof", at: [-2, 0, 1], turn: 0, want: (aim) => aim[1] > 2.8 && aim[1] < 4.2 },
  { name: "steep-side", at: [51.5, 0, 12], turn: 90, want: (aim) => Math.abs(aim[1] - 1.5) < 0.011 && aim[0] > 45.5 && aim[0] < 48.5 },
  { name: "near-feet", at: [-20, 0, -0.9], turn: 64, near: true, want: (aim, feet) => flat(aim, feet) < 0.2 },
  // His Brave list, step 8: the floor beyond the 1.0 m cover wall (z 3 to 3.45), short of house b (z -3.6).
  { name: "cover-wall-over", at: [-4.5, 0, 7.5], turn: 0, want: (aim) => aim[1] < 0.01 && aim[2] > 0.3 && aim[2] < 2.4 },
  // His Brave list, step 5 (AIM-RAISED): on the gentle platform's top (1 m; x 45 to 49, z 4 to 8) looking west, the
  // cursor on the top itself; and on the steep platform's top (1.5 m; x 45 to 49, z 10 to 14) looking east, the
  // cursor on the floor beyond its edge.
  { name: "raised-dive", at: [48, 1, 6], turn: 90, feetY: 1, want: (aim) => Math.abs(aim[1] - 1) < 0.011 && aim[0] > 45.3 && aim[0] < 46.6 },
  { name: "raised-level", at: [46, 1.5, 12], turn: -90, feetY: 1.5, want: (aim) => aim[1] < 0.01 && aim[0] > 52 && aim[0] < 58 },
  // The dive again with the aim as far ahead as the 4 m top allows: 1.6 m ahead (raised-dive) the aimed point lies,
  // on screen, inside his own figure, and the line crosses it.
  { name: "raised-dive-far", at: [48.6, 1, 6], turn: 90, feetY: 1, want: (aim) => Math.abs(aim[1] - 1) < 0.011 && aim[0] > 45.1 && aim[0] < 45.75 },
];
// SCENES_ONLY=a,b limits a pass to the scenes named; the find pass then keeps the other scenes' kept places.
const ONLY = process.env.SCENES_ONLY === undefined ? null : process.env.SCENES_ONLY.split(",");
const RUN = SCENES.filter((scene) => ONLY === null || ONLY.includes(scene.name));

const SPAWN = '"at": [\n        -20,\n        0,\n        -0.9\n      ]';
const TURN = '"turn_deg": 64,';

function bundleText(scene) {
  const original = fs.readFileSync(path.join(dist, "content.json"), "utf8");
  const bundle = JSON.parse(original);
  if (`${JSON.stringify(bundle, null, 2)}\n` !== original) throw new Error("the bundle's own form is not two-space JSON: change it another way");
  const swap = (name, from, to) => {
    const file = bundle.files.find((entry) => entry.path === name);
    if (!file.text.includes(from)) throw new Error(`${name} holds no ${JSON.stringify(from)}`);
    file.text = file.text.replace(from, to);
  };
  swap("maps/test-scene.json", SPAWN, `"at": [\n        ${scene.at[0]},\n        ${scene.at[1]},\n        ${scene.at[2]}\n      ]`);
  swap("camera/follow.json", TURN, `"turn_deg": ${scene.turn},`);
  return `${JSON.stringify(bundle, null, 2)}\n`;
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

async function open(browser, scene, errors) {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2 });
  page.on("pageerror", (error) => errors.push(`${scene.name}: ${String(error)}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${scene.name}: ${message.text()}`);
  });
  const body = bundleText(scene);
  await page.route("**/content.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body }));
  await page.goto(`http://127.0.0.1:${PORT}/`);
  return page;
}

async function find(browser, errors) {
  const pixels = ONLY !== null && fs.existsSync(PIXELS) ? JSON.parse(fs.readFileSync(PIXELS, "utf8")) : {};
  for (const scene of RUN) {
    const page = await open(browser, scene, errors);
    await page.waitForFunction(() => {
      const data = window.__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= 60 && data.soldier !== null && data.soldier.grounded;
    }, null, { timeout: 90000 });
    await page.evaluate(() => {
      for (const id of ["overlay", "notice"]) {
        const element = document.getElementById(id);
        if (element !== null) element.style.visibility = "hidden";
      }
    });
    const read = () => page.evaluate(() => window.__shambleReport());
    const x = WIDTH / 2;
    const restY = Math.round(HEIGHT * 0.8);
    await page.mouse.move(x, restY);
    await pause(2500);
    const first = await read();
    console.log(`== ${scene.name}: soldier ${JSON.stringify(first.soldier)} yaw ${first.cameraYaw} backend ${first.picture.backend} drawnSegments ${first.drawnSegments} counters ${JSON.stringify(first.counters)}`);
    if (Math.abs(first.soldier.y - (scene.feetY ?? 0)) > 0.01) throw new Error(`${scene.name}: he stands at height ${first.soldier.y}, not ${scene.feetY ?? 0}`);
    await page.mouse.down({ button: "right" });
    const at = async (y) => {
      await page.mouse.move(x, y);
      await pause(1800);
      const now = await read();
      const over = await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.id, [x, y]);
      console.log(`   y ${y.toFixed(1)} over ${over} aiming ${now.soldier?.aiming} aim ${JSON.stringify(now.soldier?.aim)} facing ${now.soldier?.facing}`);
      return now;
    };
    let chosen = null;
    if (scene.near === true) {
      // Along the camera's own forward direction on the ground the aim runs away from him as the cursor rises: halve
      // the stretch between a cursor behind his feet and one beyond them.
      const turn = (scene.turn * Math.PI) / 180;
      const forward = [-Math.sin(turn), -Math.cos(turn)];
      const signed = (now) => (now.soldier.aim[0] - now.soldier.x) * forward[0] + (now.soldier.aim[2] - now.soldier.z) * forward[1];
      let low = HEIGHT * 0.9;
      let high = HEIGHT * 0.1;
      for (let step = 0; step < 14 && chosen === null; step += 1) {
        const y = (low + high) / 2;
        const now = await at(y);
        if (now.soldier?.aim == null) throw new Error("no aim in the report");
        if (scene.want(now.soldier.aim, now.soldier)) chosen = y;
        else if (signed(now) < 0) low = y;
        else high = y;
      }
    } else {
      for (let share = scene.from ?? 0.9; share >= (scene.to ?? 0.06) && chosen === null; share -= scene.step ?? 0.03) {
        const y = Math.round(HEIGHT * share * 2) / 2;
        const now = await at(y);
        const aim = now.soldier?.aim ?? null;
        if (aim !== null && scene.want(aim, now.soldier)) chosen = y;
      }
    }
    if (chosen === null) throw new Error(`${scene.name}: no cursor place on the middle line gives the aim the scene wants`);
    // The shot's own moves, as the shoot pass makes them: from the resting place to the chosen one, then still.
    await page.mouse.move(x, restY);
    await pause(1500);
    await page.mouse.move(x, chosen);
    await pause(4000);
    const last = await read();
    console.log(`   chosen y ${chosen}: soldier ${JSON.stringify(last.soldier)} drawnSegments ${last.drawnSegments} drawnOwnTurn ${last.drawnOwnTurn} counters ${JSON.stringify(last.counters)} errors ${last.errors}`);
    if (!scene.want(last.soldier.aim, last.soldier)) throw new Error(`${scene.name}: the aim moved off the wanted place on the shot's own moves`);
    pixels[scene.name] = { x, restY, y: chosen };
    await page.mouse.up({ button: "right" });
    await page.close();
  }
  fs.writeFileSync(PIXELS, `${JSON.stringify(pixels, null, 2)}\n`);
}

async function shoot(browser, errors) {
  const pixels = JSON.parse(fs.readFileSync(PIXELS, "utf8"));
  for (const scene of RUN) {
    const pixel = pixels[scene.name];
    if (pixel === undefined) throw new Error(`no cursor place kept for ${scene.name}: run the find pass first`);
    const page = await open(browser, scene, errors);
    // The players' page says nothing about itself: a fixed wait for the match to start and the camera to come to rest.
    await pause(12000);
    await page.mouse.move(pixel.x, pixel.restY);
    await pause(2500);
    if (scene.rest !== undefined) await page.screenshot({ path: SHOTS[side][scene.rest] });
    await page.mouse.down({ button: "right" });
    await pause(1500);
    await page.mouse.move(pixel.x, pixel.y);
    await pause(4000);
    await page.screenshot({ path: SHOTS[side][scene.name] });
    await page.mouse.up({ button: "right" });
    await page.close();
    console.log(`${side} ${scene.name}: written`);
  }
}

(async () => {
  if ((pass !== "find" && pass !== "shoot") || dist === undefined || SHOTS[side] === undefined) throw new Error("usage: renders.cjs find <development build> | shoot <production build> <before|after>");
  // The zip's small server, from the head's development build: a production build holds none, and this one serves
  // any folder it is given, with the page's own headers.
  const serve = await import(SERVE);
  const server = serve.createServer({ root: dist });
  await serve.listen(server, PORT);
  const browser = await chromium.launch();
  const errors = [];
  try {
    if (pass === "find") await find(browser, errors);
    else await shoot(browser, errors);
    console.log("page errors:", JSON.stringify(errors));
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
