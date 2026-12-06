import SimWorker from "@shamble/sim-worker/worker?worker";
import { FrameTimes } from "../harness/frame-times.ts";
import { actionBit, BUTTON_NAMES } from "../input/actions.ts";
import { KeyboardInput } from "../input/keyboard.ts";
import { moveWord } from "../input/move.ts";
import { MIDDLE_BUTTON, MIDDLE_HELD, PointerInput } from "../input/pointer.ts";
import { runHeader } from "../harness/run-header.ts";
import type { ReportData, SceneRows } from "../overlay/report.ts";
import { createPicture } from "../render/index.ts";
import { StaminaBar, staminaMeter } from "../hud/stamina.ts";
import { NO_SOLDIER, OWN_SPRINT_LOCKED, ownAim, ownPose, POSE, readOwn, soldierCount } from "../soldier/rows.ts";
import { gunTip } from "../soldier/stand-in.ts";
import { type ContentFile, type ContentSource, fetchContent, PageContent, takeWorkerError, takeWorkerMessage } from "./content.ts";
import { installErrorHook } from "./error-hook.ts";
import { readFlags } from "./flags.ts";
import { lostAndDoubled } from "./press-tally.ts";
import { WorkerLink } from "./worker-link.ts";

// Written into the code by the build (vite.config.mjs, `define`). In a production build the first is the literal
// `false`, so everything behind it, the readout and the report among it, is cut out of the bundle; a scan of the
// built files checks that (the production check).
declare const __SHAMBLE_DEVTOOLS__: boolean;
declare const __SHAMBLE_COMMIT__: string;
const COMMIT = __SHAMBLE_COMMIT__;

/** The readout is rewritten this often, never every frame. */
const READOUT_EVERY_MS = 250;

/**
 * The app shell's boot order: the picture first (`await renderer.init()` before the first frame), then the content
 * (taken once from `source`; no Worker is made when it fails), then the Worker started on it, then the frame loop. The
 * page reads its copy of the content only after the Worker's `ready` (content.ts). Each drawn frame posts the newest
 * input once (the keys held, the running press counts, the keys' move under the camera's turn and the cursor's ray)
 * and draws between two blocks. The page never loads or calls the Wasm: the Worker does. The player's page starts it
 * by `boot`, below; the level tool's play tab, through `start.ts`, on the bundle the tool hands it.
 */
export async function startGame(source: ContentSource): Promise<void> {
  const notice = document.getElementById("notice");
  if (notice !== null) notice.hidden = true;
  // A failure the page cannot go on from is said on the page itself, in every build, in plain text.
  const fail = (text: string): void => {
    if (notice === null) return;
    notice.textContent = text;
    notice.hidden = false;
  };
  const canvas = document.getElementById("view");
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error("the page has no canvas to draw on");
  const flags = readFlags(location.search, __SHAMBLE_DEVTOOLS__);
  const errors = installErrorHook(window);

  const picture = createPicture();
  // The live camera panel's place, in a development build: hidden until the backquote key shows it.
  let panelHost: HTMLElement | null = null;
  if (__SHAMBLE_DEVTOOLS__) {
    panelHost = document.createElement("div");
    panelHost.id = "camera-panel";
    panelHost.hidden = true;
    document.body.append(panelHost);
  }
  const info = await picture.start(canvas, { forceWebGL: flags.forceWebGL, panelHost }).catch((error: unknown) => {
    fail(`This page could not start drawing: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  });
  // The backend that really runs is named in the log and on the page itself, in every build (ADR 0003 part 4).
  console.info(`Shamble Frontlines ${COMMIT}: backend ${info.backend}${info.adapter === "" ? "" : ` (${info.adapter})`}`);
  document.documentElement.dataset["backend"] = info.backend;
  document.documentElement.dataset["commit"] = COMMIT;

  // The content, taken once before any Worker exists: a failure is said on the page in fixed words, and nothing starts.
  const fetched = await source();
  if (!fetched.ok) {
    errors.note(fetched.problem);
    fail(`The match did not start: ${fetched.problem}`);
    return;
  }
  // What the page read of the content, once, on the Worker's `ready`: the map goes to the picture, and in development
  // the files and the drawn scene's counts are kept for the readout (counted here once, never in a frame).
  let delivered: { readonly files: readonly ContentFile[]; readonly scene: SceneRows } | null = null;
  let bodyHeightM = 0;
  const content = new PageContent((read) => {
    picture.setContent(read.picture);
    bodyHeightM = read.picture.bodyHeightM;
    if (__SHAMBLE_DEVTOOLS__) {
      const drawn = picture.inventory() ?? [];
      const count = (kind: string): number => drawn.filter((object) => object.kind === kind).length;
      delivered = { files: read.files, scene: { map: read.picture.map.id, boxes: count("box"), ramps: count("ramp"), regions: count("region") } };
    }
  });

  // The clock both sides share.
  const clock = (): number => performance.timeOrigin + performance.now();
  const worker = new SimWorker();
  const link = new WorkerLink(worker, clock);
  // The game's keys, wherever the focus is; in a text box, and in the camera panel's controls, only a key that comes
  // up counts (`KeyboardInput.key`). When the window loses the focus or the tab is hidden, no key-up will come:
  // every key counts as let go.
  const keys = new KeyboardInput();
  // An event's own time, on the clock both sides share; an event without one gets the handler's.
  const at = (event: Event): number => (event.timeStamp > 0 ? performance.timeOrigin + event.timeStamp : clock());
  const onKey = (event: KeyboardEvent): void => {
    const target = event.target instanceof Element ? event.target : null;
    const typing = target !== null && (target.closest("textarea, input") !== null || (panelHost?.contains(target) ?? false));
    // The backquote key shows and hides the camera panel (a development build has one); it is no game key. A text
    // box keeps its backquote.
    const inText = target !== null && target.closest('textarea, input[type="text"]') !== null;
    if (panelHost !== null && event.code === "Backquote" && event.type === "keydown" && !event.repeat && !inText) {
      panelHost.hidden = !panelHost.hidden;
      // A hidden panel holds no focus: a key would otherwise still count as typed into one of its controls.
      const focused = document.activeElement;
      if (panelHost.hidden && focused instanceof HTMLElement && panelHost.contains(focused)) focused.blur();
    }
    if (keys.key(event.code, event.type === "keydown", event.repeat, at(event), typing)) event.preventDefault();
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  // The cursor, wherever it is over the page (the canvas fills the window); the canvas keeps the browser's menu off
  // the right button, which is the aim since the sights (his ROWS-6-7).
  const pointer = new PointerInput();
  window.addEventListener("blur", () => {
    keys.clear(clock());
    pointer.letGo();
  });
  // A mouse button of the game's is let go by any event that no longer names it: its release, and a move after a
  // release the page never saw (Firefox opens its own menu on Shift and the right button, whatever the page says,
  // and the menu takes the release). A move compares two whole numbers and reads its time only then.
  window.addEventListener("pointermove", (event) => {
    pointer.moved(event.clientX, event.clientY, event.buttons);
    if ((keys.mouseHeld & ~event.buttons) !== 0) keys.mouse(event.buttons, at(event));
  });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  // A press on the picture. The camera's turn (his TURN-NOW (a) of 2026-11-30): the middle button held, as in his
  // sandbox; its press is cancelled, so the browser starts no scrolling of its own with it (Brave on Windows
  // would). And the game's own mouse buttons, the aim: counted by the keyboard as a key's press is. Either way the
  // pointer is captured, so a drag past the window's edge still turns and a release out there still arrives. A press
  // while another button is held arrives as a move that names it (a plain move names none). The canvas hears a
  // press before the window hears its move, so the turn starts at the press's own place.
  const press = (event: PointerEvent): void => {
    if (event.button < 0) return;
    const turn = event.button === MIDDLE_BUTTON && (event.buttons & MIDDLE_HELD) !== 0;
    if (turn) {
      event.preventDefault();
      pointer.pressed(event.button, event.buttons, event.clientX, event.clientY);
    }
    const before = keys.mouseHeld;
    keys.mouse(event.buttons, at(event), event.button);
    if (!turn && (keys.mouseHeld & ~before) === 0) return;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is gone already cannot be captured: the turn then ends at the window's edge.
    }
  };
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointermove", press);
  canvas.addEventListener("mousedown", (event) => {
    if (event.button === MIDDLE_BUTTON) event.preventDefault();
  });
  canvas.addEventListener("auxclick", (event) => event.preventDefault());
  window.addEventListener("pointerup", (event) => {
    pointer.released(event.buttons);
    keys.mouse(event.buttons, at(event));
  });
  window.addEventListener("pointercancel", (event) => {
    pointer.letGo();
    keys.mouse(0, at(event));
  });
  // The link decides that the match is over and stops the Worker (`WorkerLink.end`), whichever way the problem
  // came; here the first problem is counted once and said on the page.
  const stopped = (problem: string): void => {
    errors.note(problem);
    fail(`The match stopped: ${problem}`);
  };
  // A method with a name of its own, so that a heap profile can charge the listener's whole body to it. The page's
  // copy of the bundle is read on the Worker's `ready` and let go as soon as the match ends (content.ts).
  const listener = {
    blockArrived(event: MessageEvent<unknown>): void {
      const problem = takeWorkerMessage(link, content, event);
      if (problem !== "") stopped(problem);
    },
  };
  worker.addEventListener("message", listener.blockArrived);
  worker.addEventListener("error", (event) => {
    // A script that does not load gives an event with no message. Cancelled, so the window does not count it again.
    event.preventDefault();
    const problem = takeWorkerError(link, content, event.message);
    if (problem !== "") stopped(problem);
  });
  content.start(fetched.value, link, flags.padBytes);

  const frames = __SHAMBLE_DEVTOOLS__ ? new FrameTimes() : null;
  const resize = (): void => picture.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
  window.addEventListener("resize", resize);
  resize();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      keys.clear(clock());
      pointer.letGo();
    }
    link.visibility(document.hidden);
    frames?.skip();
  });
  if (document.hidden) link.visibility(true);

  let readout: ((timeMs: number) => void) | null = null;
  let aimLine: (() => void) | null = null;
  if (__SHAMBLE_DEVTOOLS__ && frames !== null) {
    const [{ Overlay }, { formatReport, readoutLines }, { DarkGate, KeyDiagram, KeyLights }] = await Promise.all([
      import("../overlay/overlay.ts"),
      import("../overlay/report.ts"),
      import("../overlay/keys.ts"),
    ]);
    const data = (): ReportData => ({
      header: runHeader(window, COMMIT, flags.runLabel),
      picture: info,
      forceWebGL: flags.forceWebGL,
      webgpuOffered: "gpu" in navigator,
      counters: picture.counters(),
      tick: link.tick,
      tickHz: link.tickHz,
      blocks: link.blocks,
      blockBytes: link.blockBytes,
      posts: link.posts,
      messages: { sent: link.sent, received: link.received, refused: link.refused },
      postUsed: link.postUsed,
      keys: BUTTON_NAMES.join(" "),
      presses: {
        made: keys.presses,
        echoed: link.echo.presses,
        ...(lostAndDoubled(keys.pressesByButton, link.echo.pressesByButton, keys.changedAt, clock()) ?? { lost: null, doubled: null }),
      },
      releases: { made: keys.releases, echoed: link.echo.releases, doubled: link.echo.heldWithoutPress },
      olderPosts: link.olderPosts,
      wrongKeys: link.wrongKeys,
      keyToTickP50: link.keyToTick.percentile(50),
      keyToTickP95: link.keyToTick.percentile(95),
      keyToTickCount: link.keyToTick.count,
      frames: frames.frames,
      fps: frames.fps(),
      frameP50: frames.percentile(50),
      frameP99: frames.percentile(99),
      deliveryP50: link.delivery.percentile(50),
      deliveryP95: link.delivery.percentile(95),
      errors: errors.log.count,
      lastError: errors.log.last,
      pauses: link.pauses,
      lastPause: link.lastPause,
      worker: link.stats,
      content: delivered !== null ? delivered.files : content.holding ? "holding" : content.refused ? "refused" : "none",
      scene: delivered?.scene ?? null,
      // From the newest block held, which is readable between frames too (the picked pair is a frame's own).
      soldier: readOwn(link.newestView),
      soldiers: soldierCount(link.newestView),
      blend: link.blend,
      cameraYaw: picture.cameraYaw(),
      replay: link.replayState,
    });
    // The paced replay (ADR 0004's mark PM-0004-28): the committed lane recording, the frozen content it ran on and
    // its hashes file, which a development build keeps beside the page (build.mjs), go to the Worker, which runs the
    // recording in the match's place at live pace while this page draws on. `?replay-steps=<n>` replays its first n.
    const replayFile = async (ending: string): Promise<ArrayBuffer> => {
      const response = await fetch(`./replay/lane-walk.${ending}`);
      if (!response.ok) throw new Error(`lane-walk.${ending} answered ${response.status}`);
      return response.arrayBuffer();
    };
    const askReplay = (): void => {
      Promise.all([replayFile("rec"), replayFile("content.json"), replayFile("hashes")]).then(
        ([recording, bundle, hashes]) => link.replay(recording, bundle, hashes, flags.replaySteps),
        (error: unknown) => errors.note(`the replay's files did not load: ${error instanceof Error ? error.message : String(error)}`),
      );
    };
    const overlay = new Overlay(document.body, () => formatReport(data()), askReplay);
    // The browser tests read the same numbers the readout shows, and the scene as drawn.
    (window as unknown as { __shambleReport: () => ReportData }).__shambleReport = data;
    (window as unknown as { __shambleScene: () => ReturnType<typeof picture.inventory> }).__shambleScene = () => picture.inventory();
    const diagram = new KeyDiagram(document.body, BUTTON_NAMES, new KeyLights());
    // His RESUME-FLASH (b): the diagram goes dark the moment the tab hides, and follows the echo again from the
    // first block of a tick after the return (`DarkGate`).
    const gate = new DarkGate();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        gate.hide();
        diagram.dark();
      } else gate.show(link.tick);
    });
    // The tools' aim line: from the tip of the soldier's gun as this frame draws it (the pose the picture blends for
    // this frame, and the stand-in's own gun bar) to the point the server holds as his aim, which the endpoint cast
    // from the cursor's ray. It shows what a shot will be tested against, on ramps and ledges too, so its far end
    // moves once a tick and a tick or more after the cursor: the sights' own line comes with the sights (4d). No
    // line while he is down. Where a shot starts is the simulation's own rule, and comes with shooting.
    console.info("Development tools: the aim-line is drawn from the tip of the soldier's gun to the point he aims at.");
    const pose = new Float32Array(POSE);
    const tip = new Float32Array(3);
    const aim = new Float32Array(3);
    const line = new Float32Array(6);
    aimLine = (): void => {
      const drawn = ownPose(link.older, link.newer, link.blend, pose) && gunTip(pose, bodyHeightM, tip) && ownAim(link.newer, aim);
      if (drawn) {
        line.set(tip, 0);
        line.set(aim, 3);
      }
      picture.plainLines(line, drawn ? 1 : 0);
    };
    let next = 0;
    readout = (timeMs): void => {
      // The key diagram follows the server's echo every frame, but for the frames it is dark (the presses echoed
      // meanwhile are taken all the same, so none flashes later); the readout's text is rewritten less often.
      const pressed = link.echo.takePressed();
      if (!gate.dark(link.tick)) diagram.follow(pressed, link.echoHeld, timeMs);
      if (timeMs < next) return;
      next = timeMs + READOUT_EVERY_MS;
      link.requestReport();
      overlay.update(readoutLines(data()));
      overlay.allowReplay(link.ready && link.failure === "" && link.replayState === "none");
    };
  }

  // What the page asks for each frame, in one object made once: the keys' move under the camera's turn, and the
  // cursor's ray from the camera as the last frame drew it (six zeros, "no ray", until a frame of the match is drawn).
  const wish = { move: 0, ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0 };
  // The aim's bit in the keys' held word: the picture's sights camera follows the page's own aim, at once.
  const aimBit = actionBit("aim");
  const ray = new Float32Array(6);
  // The page's own HUD, in every build: the stamina bar, from the numbers the link reads once per block.
  const stamina = new StaminaBar(staminaMeter(document.body));
  picture.loop((timeMs) => {
    const cursorX = pointer.x(window.innerWidth);
    const cursorY = pointer.y(window.innerHeight);
    wish.move = moveWord(keys.held, picture.cameraYaw());
    if (!picture.cursorRay(cursorX, cursorY, ray)) ray.fill(0);
    wish.ox = ray[0] ?? 0;
    wish.oy = ray[1] ?? 0;
    wish.oz = ray[2] ?? 0;
    wish.dx = ray[3] ?? 0;
    wish.dy = ray[4] ?? 0;
    wish.dz = ray[5] ?? 0;
    link.frame(keys, wish);
    // The two blocks this frame lies between, by the times their ticks were due, and how far between them.
    link.pick();
    stamina.show(link.ownStamina, (link.ownFlags & OWN_SPRINT_LOCKED) !== 0, link.ownSoldier !== NO_SOLDIER);
    aimLine?.();
    picture.draw({ older: link.older, newer: link.newer, blend: link.blend, timeMs, cursorX, cursorY, turnPixels: pointer.takeTurn(), aiming: (keys.held & aimBit) !== 0 });
    frames?.push(timeMs);
    readout?.(timeMs);
  });
}

/** The player's page (`main.ts`): the game started on the bundle beside the page, fetched once (`CONTENT_URL`). */
export function boot(): Promise<void> {
  return startGame(() => fetchContent((url) => fetch(url)));
}
