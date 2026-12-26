import SimWorker from "@shamble/sim-worker/worker?worker";
import { FrameTimes } from "../harness/frame-times.ts";
import { ACTIONS, actionBit, BUTTON_NAMES } from "../input/actions.ts";
import { KeyboardInput } from "../input/keyboard.ts";
import { moveWord } from "../input/move.ts";
import { MIDDLE_BUTTON, MIDDLE_HELD, PointerInput } from "../input/pointer.ts";
import { runHeader } from "../harness/run-header.ts";
import type { ReportData, SceneRows } from "../overlay/report.ts";
import { createPicture } from "../render/index.ts";
import { AmmoHud, ammoParts } from "../hud/ammo.ts";
import { StaminaBar, staminaMeter } from "../hud/stamina.ts";
import type { Weapon } from "@shamble/types";
import { AimLine, LINE_REACH_M } from "../cast/line.ts";
import { buildCastWorld } from "../cast/world.ts";
import { drawnTip, ShotEffects } from "../shot/effects.ts";
import { tickOf } from "../shot/events.ts";
import feel from "../shot/feel.json";
import { ViewKick } from "../shot/kick.ts";
import { ClickToFlash } from "../shot/latency.ts";
import { ShotSound } from "../shot/sound.ts";
import { RELOAD_SAME } from "../soldier/reload-watch.ts";
import { NO_SOLDIER, OWN_RELOAD_TRIED, OWN_SPRINT_LOCKED, ownId, readOwn, soldierCount } from "../soldier/rows.ts";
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
/** No aim line, before the match's content is read: the frame's plain lines are then the shots' alone. */
const NO_POINTS = new Float32Array(0);
const NO_COLOURS = new Uint8Array(0);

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
  // The live panels' places, in a development build: the camera's, and the gun's once the match's gun is read. The
  // backquote key shows and hides them together; they start hidden.
  let panelHost: HTMLElement | null = null;
  let gunHost: HTMLElement | null = null;
  if (__SHAMBLE_DEVTOOLS__) {
    const place = (id: string): HTMLElement => {
      const host = document.createElement("div");
      host.id = id;
      host.hidden = true;
      document.body.append(host);
      return host;
    };
    panelHost = place("camera-panel");
    gunHost = place("gun-panel");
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
  // What the page read of the content, once, on the Worker's `ready`: the map goes to the picture and, as the copy
  // of the cast holds it, to the sights' line, made here once a match; and in development the files and the drawn
  // scene's counts are kept for the readout (counted here once, never in a frame).
  let delivered: { readonly files: readonly ContentFile[]; readonly scene: SceneRows } | null = null;
  let sights: AimLine | null = null;
  let bodyHeightM = 0;
  // What his own shot does to the picture for a moment, in every build: the view's kick, the number of the gun that
  // shot, and the jolt of his drawn gun (shot/kick.ts).
  const kick = new ViewKick(feel);
  // The guns a development build's gun panel has the match play other numbers for than their content's, for the readout;
  // and the panel's own turn to the gun he takes up, once it is there.
  let gunTuned = "";
  let panelTakesUp: ((rank: number) => void) | null = null;
  // His rounds and his reload's bar, in every build: they show once the match's guns are read.
  const ammo = new AmmoHud(ammoParts(document.body));
  // His guns by rank and how far each one's line reaches; and the rank in his hand, which the newest block gives. What
  // the page shows of the gun is set once, on a change of it. A rank the content does not hold is no gun.
  let guns: readonly Weapon[] = [];
  let reachesM: readonly number[] = [];
  let inHand = 0;
  const takeUp = (rank: number): void => {
    inHand = rank;
    ammo.arm(guns[rank] ?? null);
    // The line reaches as far as the gun does; with no gun, as far as the aim does.
    if (sights !== null) sights.reachM = reachesM[rank] ?? LINE_REACH_M;
    if (__SHAMBLE_DEVTOOLS__) panelTakesUp?.(rank);
  };
  const content = new PageContent((read) => {
    picture.setContent(read.picture);
    sights = new AimLine(buildCastWorld(read.picture.map), read.sights.gunHeightM, read.sights.closeAimM, read.picture.bodyHeightM, LINE_REACH_M, read.sights.hitSizeM);
    bodyHeightM = read.picture.bodyHeightM;
    ({ guns } = read);
    reachesM = read.sights.rangesM;
    guns.forEach((gun, rank) => {
      kick.strengths[rank] = gun.recoil_view_kick;
    });
    takeUp(link.reload.gun);
    if (__SHAMBLE_DEVTOOLS__) {
      const drawn = picture.inventory() ?? [];
      const count = (kind: string): number => drawn.filter((object) => object.kind === kind).length;
      delivered = { files: read.files, scene: { map: read.picture.map.id, boxes: count("box"), ramps: count("ramp"), regions: count("region") } };
      if (guns.length > 0 && gunHost !== null && panelHost !== null) {
        const [host, neighbour] = [gunHost, panelHost];
        // The live gun panel, for the gun in his hand, in a chunk of its own that a production build never holds. He may
        // have swapped before it came.
        void import("../gun/gun-panel.ts").then(({ mountGunPanel }) => {
          panelTakesUp = mountGunPanel(
            host,
            guns,
            {
              tune: (rank, numbers, answered) => link.tuneGun(rank, numbers, answered),
              kick: (rank, strength) => {
                kick.strengths[rank] = strength;
              },
              tuned: (ids) => {
                gunTuned = ids;
              },
            },
            neighbour,
          );
          panelTakesUp(inHand);
        });
      }
    }
  });

  // The clock both sides share.
  const clock = (): number => performance.timeOrigin + performance.now();
  const worker = new SimWorker();
  const link = new WorkerLink(worker, clock);
  // The game's keys, wherever the focus is; in a text box, and in the live panels' controls, only a key that comes
  // up counts (`KeyboardInput.key`). When the window loses the focus or the tab is hidden, no key-up will come:
  // every key counts as let go.
  const keys = new KeyboardInput();
  // An event's own time, on the clock both sides share; an event without one gets the handler's.
  const at = (event: Event): number => (event.timeStamp > 0 ? performance.timeOrigin + event.timeStamp : clock());
  const onKey = (event: KeyboardEvent): void => {
    const target = event.target instanceof Element ? event.target : null;
    const inPanel = (element: Element): boolean => (panelHost?.contains(element) ?? false) || (gunHost?.contains(element) ?? false);
    const typing = target !== null && (target.closest("textarea, input") !== null || inPanel(target));
    // The backquote key shows and hides the live panels (a development build has them); it is no game key. A text
    // box keeps its backquote.
    const inText = target !== null && target.closest('textarea, input[type="text"]') !== null;
    if (panelHost !== null && gunHost !== null && event.code === "Backquote" && event.type === "keydown" && !event.repeat && !inText) {
      panelHost.hidden = !panelHost.hidden;
      gunHost.hidden = panelHost.hidden || gunHost.childElementCount === 0;
      // A hidden panel holds no focus: a key would otherwise still count as typed into one of its controls.
      const focused = document.activeElement;
      if (panelHost.hidden && focused instanceof HTMLElement && inPanel(focused)) focused.blur();
    }
    // A key that goes down with Ctrl or Cmd held is the browser's, as one typed into a text box is the box's: Ctrl+R
    // refreshes the page and is no reload.
    const reloads = keys.pressesByButton[reloadButton] ?? 0;
    if (keys.key(event.code, event.type === "keydown", event.repeat, at(event), typing || event.ctrlKey || event.metaKey)) event.preventDefault();
    if ((keys.pressesByButton[reloadButton] ?? 0) !== reloads) sound.wake();
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  // The shots, in every build (shot/): each one's tracer and flash, its sound, and in a development build the
  // click-to-flash time. The sound starts on a press of fire or R, inside its event, as a browser lets a page.
  const effects = new ShotEffects(feel);
  const sound = new ShotSound(feel);
  const latency = __SHAMBLE_DEVTOOLS__ ? new ClickToFlash() : null;
  const fireButton = ACTIONS.indexOf("fire");
  const reloadButton = ACTIONS.indexOf("reload");
  // The reload's click by what a block changed (reload-watch.ts): its pitch.
  const clickRates = [0, feel.click_rate_began, feel.click_rate_ended, feel.click_rate_hit];
  const tip = new Float32Array(3);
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
  // would). And the game's own mouse buttons, the aim and the fire: counted by the keyboard as a key's press is. Either way the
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
    const fired = keys.pressesByButton[fireButton] ?? 0;
    keys.mouse(event.buttons, at(event), event.button);
    if ((keys.pressesByButton[fireButton] ?? 0) !== fired) {
      sound.wake();
      latency?.press(at(event));
    }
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
  if (__SHAMBLE_DEVTOOLS__ && frames !== null) {
    const [{ Overlay }, { formatReport, readoutLines }, { DarkGate, KeyDiagram, KeyLights }, { watchContent }] = await Promise.all([
      import("../overlay/overlay.ts"),
      import("../overlay/report.ts"),
      import("../overlay/keys.ts"),
      import("./content-watch.ts"),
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
      gun: link.gun?.rows() ?? { state: "none", waits: 0, lastWaitTicks: 0 },
      gunName: guns[link.reload.gun]?.id ?? "no gun",
      // A replayed match keeps the gun it was recorded with.
      gunTuned: link.replayState === "none" ? gunTuned : "",
      reload: { ...link.reload.rows(), clicks: sound.clicks },
      dummies: link.dummies?.rows() ?? { count: 0, down: 0, firstHealth: null, falls: 0, returns: 0 },
      shots: {
        taken: link.shots.taken,
        drawn: effects.shown,
        unplayed: link.shots.dropped + link.shots.stale,
        cut: effects.dropped,
        crosses: effects.crosses,
        headCrosses: effects.headCrosses,
        heard: sound.played,
        unheard: sound.unheard,
        clickToFlash: latency?.newest ?? Number.NaN,
        clickToFlashMedian: latency?.median() ?? Number.NaN,
        clickToFlashCount: latency?.count ?? 0,
      },
      soldiers: soldierCount(link.newestView),
      blend: link.blend,
      cameraYaw: picture.cameraYaw(),
      drawnOwnTurn: picture.drawnOwnTurn(),
      drawnSegments: picture.drawnSegments(),
      drawnLensDeg: picture.drawnLensDeg(),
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
    // What the last saved content file came to: a line of the readout only once one was saved.
    let saved: readonly string[] = [];
    watchContent(import.meta.hot, (line) => {
      saved = [line];
    });
    let next = 0;
    readout = (timeMs): void => {
      // The key diagram follows the server's echo every frame, but for the frames it is dark (the presses echoed
      // meanwhile are taken all the same, so none flashes later); the readout's text is rewritten less often.
      const pressed = link.echo.takePressed();
      if (!gate.dark(link.tick)) diagram.follow(pressed, link.echoHeld, timeMs);
      if (timeMs < next) return;
      next = timeMs + READOUT_EVERY_MS;
      link.requestReport();
      overlay.update([...readoutLines(data()), ...saved]);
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
    const [width, height] = [window.innerWidth, window.innerHeight];
    const cursorX = pointer.x(width);
    const cursorY = pointer.y(height);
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
    const present = link.ownSoldier !== NO_SOLDIER;
    stamina.show(link.ownStamina, (link.ownFlags & OWN_SPRINT_LOCKED) !== 0, present);
    if (link.reload.gun !== inHand) takeUp(link.reload.gun);
    ammo.show(link.reload.rounds, link.reload.rest, (link.ownFlags & OWN_RELOAD_TRIED) !== 0, present, cursorX, cursorY, width, height);
    const changed = link.reload.takeChange();
    if (changed !== RELOAD_SAME) sound.click(clickRates[changed] ?? 1);
    // The sights, in every build: the page's own aim from this frame's ray, its own soldier's turn from that aim, and
    // his shot's line while he aims (cast/line.ts). A recording replayed in the match's place is no one's cursor to
    // turn: nothing is turned or drawn over it.
    const aiming = (keys.held & aimBit) !== 0;
    const live = link.replayState === "none";
    // His own shots this frame first: the view's kick and the jolt of his drawn gun, which his line and his tracers
    // then start from.
    const tick = tickOf(link.newer);
    const own = live ? ownId(link.newer) : NO_SOLDIER;
    if (own === NO_SOLDIER) kick.advance(timeMs, 0, 0);
    else kick.advance(timeMs, link.shots.dueFrom(tick, own, 0), link.shots.dueFrom(tick, own, 1));
    let ownTurn = Number.NaN;
    if (sights !== null) {
      sights.update(link.older, link.newer, link.blend, ray, aiming, live, link.posts | 0, kick.jolt);
      ownTurn = sights.turn;
    }
    // The shots due against the newer block begin their tracers, flashes and sound: his own from his gun as this
    // frame draws it, any other from where the server started it. The frame's plain lines are one buffer, the aim
    // line's first, then the shots' (shot/effects.ts). A frame with no shot due works out no gun tip.
    if (link.shots.due(tick) > 0) {
      const tipped = own !== NO_SOLDIER && drawnTip(link.older, link.newer, link.blend, ownTurn, bodyHeightM, tip, kick.jolt);
      effects.start(link.shots, tick, timeMs, own, tipped ? tip : null);
      sound.play(effects.started - effects.startedSecond, effects.startedSecond);
      if (effects.ownStarted > 0) latency?.flash(performance.timeOrigin + timeMs, effects.ownStarted);
    }
    effects.ride(link.older, link.newer, link.blend);
    effects.yaw = picture.cameraYaw();
    if (sights !== null) effects.draw(timeMs, sights.points, sights.colours, sights.count);
    else effects.draw(timeMs, NO_POINTS, NO_COLOURS, 0);
    picture.plainLines(effects.points, effects.count, effects.colours);
    picture.draw({
      older: link.older,
      newer: link.newer,
      blend: link.blend,
      timeMs,
      cursorX,
      cursorY,
      turnPixels: pointer.takeTurn(),
      aiming,
      ownTurn,
      widen: kick.widen,
      jolt: kick.jolt,
    });
    frames?.push(timeMs);
    readout?.(timeMs);
  });
}

/** The player's page (`main.ts`): the game started on the bundle beside the page, fetched once (`CONTENT_URL`). */
export function boot(): Promise<void> {
  return startGame(() => fetchContent((url) => fetch(url)));
}
