import { expect, test } from "vitest";
import { fixed, formatReport, readoutLines, type ReportData } from "./report.ts";

const DATA: ReportData = {
  header: {
    commit: "abc1234",
    label: "",
    userAgent: "TestBrowser/1.0",
    hardwareConcurrency: 8,
    display: "1920x1080 at 1x, 24 bit",
    crossOriginIsolated: false,
    at: "2026-11-19T00:00:00.000Z",
  },
  picture: { backend: "WebGL 2 fallback", adapter: "", timestampQuery: false },
  forceWebGL: false,
  webgpuOffered: false,
  counters: { drawCalls: 2, triangles: 2, lines: 202, geometries: 2, textures: 0, programs: 2 },
  tick: 900,
  tickHz: 30,
  blocks: 900,
  blockBytes: 44,
  posts: 1800,
  messages: { sent: 899, received: 900, refused: 0 },
  postUsed: 1799,
  olderPosts: 0,
  wrongKeys: 0,
  keys: "W A S D Space Shift",
  presses: { made: 12, echoed: 12, lost: 0, doubled: 0 },
  releases: { made: 11, echoed: 11, doubled: 0 },
  keyToTickP50: 21.5,
  keyToTickP95: Number.NaN,
  keyToTickCount: 7,
  frames: 1800,
  fps: 60,
  frameP50: 16.67,
  frameP99: 17.2,
  deliveryP50: 0.4,
  deliveryP95: Number.NaN,
  errors: 0,
  lastError: "",
  pauses: 1,
  lastPause: { hiddenMs: 61_234, ticksWhileHidden: 0 },
  worker: null,
  content: [
    { path: "maps/test-scene.json", format: "shamble-map", version: 1 },
    { path: "movement/soldier.json", format: "shamble-movement", version: 2 },
  ],
  scene: { map: "test-scene", boxes: 17, ramps: 6, regions: 6 },
  soldier: { x: 12.345, y: 0, z: -5.5, facing: 1.5708, speed: 6.3, grounded: true, sprinting: false, aiming: false, stamina: 0.874, sprintLocked: false, aim: [10.25, 0, 3.1] },
  gun: { state: "ready", waits: 2, lastWaitTicks: 5 },
  gunName: "smg",
  gunTuned: "",
  reload: { rounds: 31, rest: 3400, began: 3, ended: 1, hits: 1, hitWith: 3500, clicks: 4 },
  shots: { taken: 14, drawn: 13, unplayed: 1, cut: 0, crosses: 7, headCrosses: 2, heard: 12, unheard: 1, clickToFlash: 61.25, clickToFlashMedian: 58.5, clickToFlashCount: 9 },
  dummies: { count: 0, down: 0, firstHealth: null, falls: 0, returns: 0 },
  soldiers: 1,
  blend: 0.42,
  cameraYaw: 1.117,
  drawnOwnTurn: 1.5708,
  drawnSegments: 2,
  drawnLensDeg: 13.85,
  replay: "none",
};

test("the replay has a line of its own only once it was asked for, and the report always says where it stands", () => {
  // Not asked for: the readout is as short as it was, and the report says so beside the camera's turn.
  expect(readoutLines(DATA)).toHaveLength(14);
  expect(formatReport(DATA)).toContain("\nblend: 0.420\ncameraYaw: 1.117\ndrawnOwnTurn: 1.571\ndrawnSegments: 2\ndrawnLensDeg: 13.850\nreplay: not run\n");
  // What the picture reads back from what it draws is the report's alone too. Where the picture gives none (he has
  // no figure; a picture that reads nothing back), the report says so.
  expect(formatReport({ ...DATA, drawnOwnTurn: null, drawnSegments: null, drawnLensDeg: null })).toContain("\ncameraYaw: 1.117\ndrawnOwnTurn: (none)\ndrawnSegments: (none)\ndrawnLensDeg: (none)\nreplay: not run\n");
  expect(formatReport({ ...DATA, drawnOwnTurn: -0.0004, drawnSegments: 0 })).toContain("\ndrawnOwnTurn: 0.000\ndrawnSegments: 0\n");
  const lines = (replay: ReportData["replay"]): [string | undefined, string] => {
    const data = { ...DATA, replay };
    return [readoutLines(data)[14], formatReport(data).split("\n").find((line) => line.startsWith("replay: ")) ?? ""];
  };
  expect(lines("running")).toEqual(["replay: running", "replay: running"]);
  // The verdict: every hash was the recording's own, or the first step whose hash was not. Never a hash itself.
  const equal = "replay: hashes equal · 1200 steps · 7104 posts ignored";
  expect(lines({ steps: 1200, firstDifference: null, ignoredPosts: 7104 })).toEqual([equal, equal]);
  const differs = "replay: the hashes differ from step 46 · 300 steps · 12 posts ignored";
  expect(lines({ steps: 300, firstDifference: 46, ignoredPosts: 12 })).toEqual([differs, differs]);
  // The camera's turn is a number of the report alone: a turn the other way prints with its sign, to the thousandth.
  expect(formatReport({ ...DATA, cameraYaw: -0.6004 })).toContain("\ncameraYaw: -0.600\n");
});

test("the readout names the backend, the ticks, the errors, the last pause and the commit", () => {
  expect(readoutLines(DATA)).toEqual([
    "backend: WebGL 2 fallback, because this browser offers no WebGPU",
    "ticks: 900 at 30 a second · blocks: 900 of 44 bytes",
    "frames: 60.0 a second · frame time 16.67 ms (p99 17.20 ms)",
    "messages: sent 899 · received 900 · refused 0",
    "content: maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 2",
    "scene: test-scene · 17 boxes · 6 ramps · 6 regions",
    "soldier: at 12.35, 0.00, -5.50 · 6.30 m/s · on the ground · stamina 87 %",
    "aim: 10.25, 0.00, 3.10 · soldiers: 1 · blend: 0.42",
    "gun: smg ready · waits: 2 · last wait: 5 ticks · 31 rounds, loading · reloads: 3 (1 hit)",
    "shots: 14 taken · 13 drawn · 1 unplayed · 0 cut · 7 hits (2 on a head) · 12 heard · click to flash: 61.25 ms (median 58.50 ms of 9)",
    "presses: 12 made · 12 echoed · 0 lost · 0 doubled",
    "errors: 0",
    "last pause: 61.2 s hidden · ticks while hidden: 0 (a match that ran on: about 1837)",
    "isolation: no · commit: abc1234",
  ]);
  const webgpu = readoutLines({ ...DATA, picture: { backend: "WebGPU", adapter: "intel, gen-12", timestampQuery: true }, lastPause: null });
  expect(webgpu[0]).toBe("backend: WebGPU (intel, gen-12)");
  // A fallback that was asked for, and one the browser fell back to, read differently; the adapter follows.
  const fallback = { ...DATA, picture: { ...DATA.picture, adapter: "ANGLE (SwiftShader)" } };
  expect(readoutLines({ ...fallback, forceWebGL: true, webgpuOffered: true })[0]).toBe(
    "backend: WebGL 2 fallback, asked for by ?backend=webgl (ANGLE (SwiftShader))",
  );
  expect(readoutLines({ ...fallback, webgpuOffered: true })[0]).toBe(
    "backend: WebGL 2 fallback, because WebGPU did not start (ANGLE (SwiftShader))",
  );
  expect(webgpu[12]).toBe("last pause: none yet");
  expect(readoutLines({ ...DATA, errors: 2, lastError: "boom" })[11]).toBe("errors: 2 (last: boom)");
  // A press is not called lost while its echo may still be on its way; afterwards it is, and one that came back
  // unmade is doubled, each with its own number.
  const presses = (echoed: number, lost: number | null, doubled: number | null) =>
    readoutLines({ ...DATA, presses: { made: 12, echoed, lost, doubled } })[10];
  expect(presses(11, null, null)).toBe("presses: 12 made · 11 echoed · (counting)");
  expect(presses(10, 2, 0)).toBe("presses: 12 made · 10 echoed · 2 lost · 0 doubled");
  expect(presses(12, 1, 1)).toBe("presses: 12 made · 12 echoed · 1 lost · 1 doubled");
});

test("the soldier's lines: none yet, in the air, sprinting, a locked sprint, no aim yet, aiming down the sights", () => {
  const lines = (soldier: ReportData["soldier"]): string[] => readoutLines({ ...DATA, soldier, soldiers: 3, blend: 1 }).slice(6, 8);
  expect(lines(null)).toEqual(["soldier: none yet", "aim: none yet · soldiers: 3 · blend: 1.00"]);
  const own = DATA.soldier;
  if (own === null) throw new Error("the fixture holds a soldier");
  expect(lines({ ...own, grounded: false, sprinting: true, stamina: 0.004, sprintLocked: true, aim: null })).toEqual([
    "soldier: at 12.35, 0.00, -5.50 · 6.30 m/s · in the air · sprinting · stamina 0 % (sprint locked)",
    "aim: none yet · soldiers: 3 · blend: 1.00",
  ]);
  // Aiming down the sights, as the server has him: said after his speed and where he stands, and in the report.
  expect(lines({ ...own, speed: 3.465, aiming: true })[0]).toBe("soldier: at 12.35, 0.00, -5.50 · 3.46 m/s · on the ground · aiming · stamina 87 %");
  expect(lines(own)[0]).toBe("soldier: at 12.35, 0.00, -5.50 · 6.30 m/s · on the ground · stamina 87 %");
  expect(formatReport({ ...DATA, soldier: { ...own, aiming: true } })).toContain("\nsoldier.sprinting: false\nsoldier.aiming: true\nsoldier.stamina: 0.874\n");
  // A place a hair under zero prints as zero.
  expect(lines({ ...own, x: -0.001, z: -0.004 })[0]).toContain("at 0.00, 0.00, 0.00 ·");
  const report = formatReport({ ...DATA, soldier: null });
  expect(report).toContain("\nsoldier: (none yet)\ngun.name: smg\ngun.state: ready\ngun.waits: 2\ngun.lastWaitTicks: 5\ngun.tunedLive: (none)\nreload.rounds: 31\nreload.rest: 3400\nreload.began: 3\nreload.ended: 1\nreload.hits: 1\nreload.hitWith: 3500\nreload.clicks: 4\nshots.taken: 14\n");
  expect(report).toContain("\nshots.clickToFlashCount: 9\nsoldiers: 1\nblend: 0.420\n");
  expect(formatReport(DATA)).toContain("\nsoldier.x: 12.345\nsoldier.y: 0.000\nsoldier.z: -5.500\nsoldier.facing: 1.571\nsoldier.speed: 6.300\nsoldier.grounded: true\nsoldier.sprinting: false\nsoldier.aiming: false\nsoldier.stamina: 0.874\nsoldier.sprintLocked: false\nsoldier.aim: 10.25, 0.00, 3.10\ngun.name: smg\ngun.state: ready\n");
});

// The trigger: the gun's line is held from every block (the link's latch), so a wait of a few ticks shows on a
// readout that is rewritten a few times a second.
test("the gun's line: its name and its state now, the waits after a sprint or a swap the page saw end, and the last one's length in ticks", () => {
  const line = (gun: ReportData["gun"]): string | undefined => readoutLines({ ...DATA, gun })[8];
  expect(line(DATA.gun)).toBe("gun: smg ready · waits: 2 · last wait: 5 ticks · 31 rounds, loading · reloads: 3 (1 hit)");
  expect(line({ state: "sprinting", waits: 2, lastWaitTicks: 5 })).toBe("gun: smg sprinting · waits: 2 · last wait: 5 ticks · 31 rounds, loading · reloads: 3 (1 hit)");
  expect(line({ state: "waiting", waits: 0, lastWaitTicks: 0 })).toBe("gun: smg waiting · waits: 0 · last wait: none yet · 31 rounds, loading · reloads: 3 (1 hit)");
  expect(line({ state: "none", waits: 0, lastWaitTicks: 0 })).toBe("gun: none yet · waits: 0 · last wait: none yet · 31 rounds, loading · reloads: 3 (1 hit)");
  expect(readoutLines({ ...DATA, reload: { ...DATA.reload, rounds: 36, rest: 0 } })[8]).toContain(" · 36 rounds · reloads: 3 (1 hit)");
  // The report: one named value per line; before the first wait its length is none, never a 0 that reads as a wait.
  const rows = (gun: ReportData["gun"]): string[] => formatReport({ ...DATA, gun }).split("\n").filter((row) => row.startsWith("gun."));
  expect(rows(DATA.gun)).toEqual(["gun.name: smg", "gun.state: ready", "gun.waits: 2", "gun.lastWaitTicks: 5", "gun.tunedLive: (none)"]);
  expect(rows({ state: "waiting", waits: 0, lastWaitTicks: 0 })).toEqual(["gun.name: smg", "gun.state: waiting", "gun.waits: 0", "gun.lastWaitTicks: (none)", "gun.tunedLive: (none)"]);
  // While the live gun panel has the match play other numbers for a gun than its content's, both name it, in his hand or not.
  expect(readoutLines({ ...DATA, gunTuned: "rifle" })[8]).toBe("gun: smg ready · waits: 2 · last wait: 5 ticks · 31 rounds, loading · reloads: 3 (1 hit) · tuned live: rifle");
  expect(formatReport({ ...DATA, gunTuned: "rifle" })).toContain("\ngun.tunedLive: rifle\n");
});

// The shot: what the blocks brought and the page drew and played, and the click-to-flash time (latency.ts).
test("the shots' line: taken, drawn, unplayed, cut and heard, and the click-to-flash time once there is one", () => {
  const line = (shots: ReportData["shots"]): string | undefined => readoutLines({ ...DATA, shots })[9];
  expect(line(DATA.shots)).toBe("shots: 14 taken · 13 drawn · 1 unplayed · 0 cut · 7 hits (2 on a head) · 12 heard · click to flash: 61.25 ms (median 58.50 ms of 9)");
  const none = { taken: 0, drawn: 0, unplayed: 0, cut: 0, crosses: 0, headCrosses: 0, heard: 0, unheard: 0, clickToFlash: Number.NaN, clickToFlashMedian: Number.NaN, clickToFlashCount: 0 };
  expect(line(none)).toBe("shots: 0 taken · 0 drawn · 0 unplayed · 0 cut · 0 hits (0 on a head) · 0 heard · click to flash: no reading yet");
  const rows = (shots: ReportData["shots"]): string[] => formatReport({ ...DATA, shots }).split("\n").filter((row) => row.startsWith("shots."));
  expect(rows(DATA.shots)).toEqual([
    "shots.taken: 14",
    "shots.drawn: 13",
    "shots.unplayed: 1",
    "shots.cut: 0",
    "shots.crosses: 7",
    "shots.headCrosses: 2",
    "shots.heard: 12",
    "shots.unheard: 1",
    "shots.clickToFlash: 61.25 ms",
    "shots.clickToFlashMedian: 58.50 ms",
    "shots.clickToFlashCount: 9",
  ]);
  expect(rows(none).slice(-3)).toEqual(["shots.clickToFlash: no reading yet", "shots.clickToFlashMedian: no reading yet", "shots.clickToFlashCount: 0"]);
});

// The dummy and the hit: the dummies stand at the end of the soldiers' line once a match holds one, and the readout
// has as many lines as without (a line more would cover the picture's places below it); the report names each number
// in every match.
test("the dummies at the end of the soldiers' line: how many and how many down, the first one's health, and the falls and returns", () => {
  const dummies = { count: 1, down: 0, firstHealth: 64, falls: 2, returns: 2 };
  const lines = readoutLines({ ...DATA, dummies });
  expect(lines).toHaveLength(readoutLines(DATA).length);
  expect(lines[7]).toBe("aim: 10.25, 0.00, 3.10 · soldiers: 1 · blend: 0.42 · dummies: 1 (0 down) · first's health: 64.00 · falls: 2 · returns: 2");
  expect(readoutLines({ ...DATA, dummies: { ...dummies, down: 1, firstHealth: 0, returns: 1 } })[7]).toBe(
    "aim: 10.25, 0.00, 3.10 · soldiers: 1 · blend: 0.42 · dummies: 1 (1 down) · first's health: 0.00 · falls: 2 · returns: 1",
  );
  // A match that held one and holds none now still says what fell and came back; one that never held one says nothing.
  expect(readoutLines({ ...DATA, dummies: { count: 0, down: 0, firstHealth: null, falls: 1, returns: 0 } })[7]).toBe(
    "aim: 10.25, 0.00, 3.10 · soldiers: 1 · blend: 0.42 · dummies: 0 (0 down) · first's health: none · falls: 1 · returns: 0",
  );
  expect(readoutLines(DATA)[7]).toBe("aim: 10.25, 0.00, 3.10 · soldiers: 1 · blend: 0.42");
  expect(readoutLines(DATA).some((line) => line.includes("dummies"))).toBe(false);
  const rows = (data: ReportData): string[] => formatReport(data).split("\n").filter((row) => row.startsWith("dummies."));
  expect(rows({ ...DATA, dummies })).toEqual(["dummies.count: 1", "dummies.down: 0", "dummies.firstHealth: 64.00", "dummies.falls: 2", "dummies.returns: 2"]);
  expect(rows(DATA)).toEqual(["dummies.count: 0", "dummies.down: 0", "dummies.firstHealth: (none)", "dummies.falls: 0", "dummies.returns: 0"]);
});

test("the report is plain text with one named value per line", () => {
  const report = formatReport({
    ...DATA,
    worker: { ticks: 900, latenessP99: 1.23456 } as unknown as ReportData["worker"],
  });
  const lines = report.split("\n");
  expect(lines[0]).toBe("Shamble Frontlines, first page: report");
  for (const expected of [
    "commit: abc1234",
    "run: (none)",
    "browser: TestBrowser/1.0",
    "backend: WebGL 2 fallback",
    "adapter: (not given)",
    "forceWebGL: false",
    "webgpuOffered: false",
    "render.drawCalls: 2",
    "deliveryP95: no reading yet",
    "messages.sent: 899",
    "messages.received: 900",
    "messages.refused: 0",
    "postUsed: 1799",
    "olderPosts: 0",
    "wrongKeys: 0",
    "keys.bound: W A S D Space Shift",
    "presses.made: 12",
    "presses.echoed: 12",
    "presses.lost: 0",
    "presses.doubled: 0",
    "releases.made: 11",
    "releases.echoed: 11",
    "releases.doubled: 0",
    "keyToTickP50: 21.50 ms",
    "keyToTickP95: no reading yet",
    "keyToTickCount: 7",
    "lastPauseTicksWhileHidden: 0",
    "worker.ticks: 900",
    "worker.latenessP99: 1.235",
  ]) {
    expect(lines, expected).toContain(expected);
  }
  expect(formatReport(DATA)).toContain("worker: (no report yet)");
  const counting = formatReport({ ...DATA, presses: { made: 1, echoed: 0, lost: null, doubled: null } });
  expect(counting).toContain("presses.lost: (counting)");
  expect(counting).toContain("presses.doubled: (counting)");
});

test("the content and the scene: each file with its own format and version, the copy's states in words, the scene's counts", () => {
  const lines = (data: Partial<ReportData>): string[] => readoutLines({ ...DATA, ...data }).slice(4, 6);
  expect(lines({})).toEqual([
    "content: maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 2",
    "scene: test-scene · 17 boxes · 6 ramps · 6 regions",
  ]);
  // Each file's version is its own, never the other file's: the two swapped read swapped.
  const mixed = lines({ content: [{ path: "maps/test-scene.json", format: "shamble-map", version: 2 }, { path: "movement/soldier.json", format: "shamble-movement", version: 1 }] });
  expect(mixed[0]).toBe("content: maps/test-scene.json shamble-map 2 · movement/soldier.json shamble-movement 1");
  expect(lines({ content: "holding", scene: null })).toEqual(["content: waiting for the loader", "scene: empty"]);
  expect(lines({ content: "none", scene: null })).toEqual(["content: not read, the match stopped first", "scene: empty"]);
  // The page's own refusal reads as such, as the notice says it (step S's review, EA-5), not as nothing read.
  expect(lines({ content: "refused", scene: null })).toEqual(["content: read and refused by the page, the notice says why", "scene: empty"]);
  // The copy report holds the same, one named value per line.
  const report = formatReport(DATA).split("\n");
  for (const expected of [
    "content.maps/test-scene.json: shamble-map 1",
    "content.movement/soldier.json: shamble-movement 2",
    "scene.map: test-scene",
    "scene.boxes: 17",
    "scene.ramps: 6",
    "scene.regions: 6",
  ]) {
    expect(report, expected).toContain(expected);
  }
  const empty = formatReport({ ...DATA, content: "none", scene: null }).split("\n");
  expect(empty).toContain("content: none");
  expect(empty).toContain("scene: (empty)");
  expect(formatReport({ ...DATA, content: "refused", scene: null }).split("\n")).toContain("content: refused");
});

test("a value that rounds to zero prints as zero, never with a minus sign", () => {
  expect(fixed(-0.001, 2)).toBe("0.00");
  expect(fixed(-0, 1)).toBe("0.0");
  expect(fixed(-0.4, 0)).toBe("0");
  expect(fixed(0.004, 2)).toBe("0.00");
  // A value that does not round to zero keeps its sign.
  expect(fixed(-0.005, 2)).toBe("-0.01");
  expect(fixed(-12.345, 1)).toBe("-12.3");
  expect(fixed(16.666, 2)).toBe("16.67");
  // His Brave report of 2026-11-19 held "deliveryP50: -0.00 ms": the two sides' clocks, each rounded by the browser.
  const lines = formatReport({
    ...DATA,
    deliveryP50: -0.0004,
    frameP50: -0.004,
    worker: { latenessP50: -0.0002 } as unknown as ReportData["worker"],
  }).split("\n");
  expect(lines).toContain("deliveryP50: 0.00 ms");
  expect(lines).toContain("frameP50: 0.00 ms");
  expect(lines).toContain("worker.latenessP50: 0.000");
  expect(lines.join("\n")).not.toMatch(/-0\.0+( |$)/m);
});
