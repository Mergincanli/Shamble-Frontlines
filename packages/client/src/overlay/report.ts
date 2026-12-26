import type { WorkerStats } from "@shamble/sim-worker";
import type { RunHeader } from "../harness/run-header.ts";
import type { PictureInfo, RenderCounters } from "../picture.ts";

/** A content file as the readout names it (the page's `ContentFile`; its shape is stated here: nothing of the app shell is imported). */
export interface ContentFileRow {
  readonly path: string;
  readonly format: string;
  readonly version: number;
}

/**
 * The page's content: its copy still held for the loader's answer, let go unread (the match ended first), read and
 * refused by the page itself (the notice says why), or read.
 */
export type ContentRows = "holding" | "none" | "refused" | readonly ContentFileRow[];

/** The drawn scene, counted once when the map was drawn: the map's id and its blocks and patches of ground. */
export interface SceneRows {
  readonly map: string;
  readonly boxes: number;
  readonly ramps: number;
  readonly regions: number;
}

/**
 * The page's own soldier as the newest block holds him (the shape is stated here: nothing of the page's other parts is
 * imported): his feet in metres, his speed over the ground, his stamina as a share of a full bar, and the point he
 * aims at, `null` while he holds no aim.
 */
export interface SoldierRows {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** The way he faces, in radians: 0 faces +z, a quarter turn +x. */
  readonly facing: number;
  readonly speed: number;
  readonly grounded: boolean;
  readonly sprinting: boolean;
  /** Whether the server has him aiming down the sights. */
  readonly aiming: boolean;
  readonly stamina: number;
  readonly sprintLocked: boolean;
  readonly aim: readonly [number, number, number] | null;
}

/**
 * The page's own soldier's gun, as every block so far showed it (the link's latch; the shape is stated here): up
 * (`ready`), down while he sprints, down in the wait after a sprint or a swap (`waiting`), or no soldier of his yet; how many
 * waits the page saw end with the gun up; and the last one's length in ticks (0 before the first).
 */
export interface GunRows {
  readonly state: "none" | "ready" | "sprinting" | "waiting";
  readonly waits: number;
  readonly lastWaitTicks: number;
}

/**
 * His magazine and reload as every block so far showed them (the link's watch, soldier/reload-watch.ts): the rounds and
 * what is left of a reload now; the reloads that began, ran out by themselves and were ended by a hit; what the block
 * before the last hit had left; and the clicks heard.
 */
export interface ReloadRows {
  readonly rounds: number;
  readonly rest: number;
  readonly began: number;
  readonly ended: number;
  readonly hits: number;
  readonly hitWith: number;
  readonly clicks: number;
}

/**
 * The shots as the page took and drew them (shot/): the shots the blocks brought; the effects begun (one a shot
 * played); the shots never played (a full pool, or too old when their frame came) and the effects cut short at the
 * plain lines' most; the hit crosses begun and those of them on a head; the shots heard and not; and the click-to-flash time, from a press of fire made while his gun
 * was still to the frame that drew his flash: the newest, the median of the last 20, and how many are held (in
 * milliseconds; no number before the first).
 */
export interface ShotRows {
  readonly taken: number;
  readonly drawn: number;
  readonly unplayed: number;
  readonly cut: number;
  readonly crosses: number;
  readonly headCrosses: number;
  readonly heard: number;
  readonly unheard: number;
  readonly clickToFlash: number;
  readonly clickToFlashMedian: number;
  readonly clickToFlashCount: number;
}

/**
 * The other soldiers, the dummies (the dummy and the hit): how many the newest block holds and how many of them are
 * down, the first one's health in points (`null` with none), and how many falls and returns the blocks showed.
 */
export interface DummyRows {
  readonly count: number;
  readonly down: number;
  readonly firstHealth: number | null;
  readonly falls: number;
  readonly returns: number;
}

/**
 * The paced replay of a recording (the readout's "Replay lane-walk" button): not asked for, running, or its verdict:
 * how many steps ran, the first step (from 1) whose shared hash was not its hashes file's (`null`: every one was), and
 * how many of the page's input posts the Worker ignored meanwhile. Never a hash.
 */
export type ReplayRows = "none" | "running" | { readonly steps: number; readonly firstDifference: number | null; readonly ignoredPosts: number };

/** Everything the readout and the copy report show. It never holds the match seed or the state hash. */
export interface ReportData {
  readonly header: RunHeader;
  readonly picture: PictureInfo;
  /** `?backend=webgl` was given. */
  readonly forceWebGL: boolean;
  /** The browser has `navigator.gpu` at all; without it the fallback is the only way. */
  readonly webgpuOffered: boolean;
  readonly counters: RenderCounters;
  readonly tick: number;
  readonly tickHz: number;
  readonly blocks: number;
  readonly blockBytes: number;
  readonly posts: number;
  /** The newest block's count of messages the endpoint sent and received and of messages either side refused. */
  readonly messages: { readonly sent: number; readonly received: number; readonly refused: number };
  /** The number of the post from which the last command the server ran was built. */
  readonly postUsed: number;
  /** The keys the page reads, by name. */
  readonly keys: string;
  /** Ticks that ran an older post than the tick before them: the keys out of order (0 on a sound Worker). */
  readonly olderPosts: number;
  /** Ticks whose echo held other keys than the post the tick used (0 on a sound Worker). */
  readonly wrongKeys: number;
  /**
   * Presses and releases the page made and the server's echo brought back. `lost` and `doubled` presses are
   * counted button by button once the keys have been quiet for a moment, and are `null` while the newest echo may
   * still be on its way. A release's `doubled` counts a button the echo showed as held again with no press
   * (`EchoTally.heldWithoutPress`).
   */
  readonly presses: { readonly made: number; readonly echoed: number; readonly lost: number | null; readonly doubled: number | null };
  readonly releases: { readonly made: number; readonly echoed: number; readonly doubled: number };
  /** From a key change to the start of the tick that took it up: the median, the 95th percentile and how many were timed. */
  readonly keyToTickP50: number;
  readonly keyToTickP95: number;
  readonly keyToTickCount: number;
  readonly frames: number;
  readonly fps: number;
  readonly frameP50: number;
  readonly frameP99: number;
  readonly deliveryP50: number;
  readonly deliveryP95: number;
  readonly errors: number;
  readonly lastError: string;
  readonly pauses: number;
  /** The last pause while the tab was hidden, as the report shows it (the shape is stated here: nothing of the app shell is imported). */
  readonly lastPause: { readonly hiddenMs: number; readonly ticksWhileHidden: number } | null;
  readonly worker: WorkerStats | null;
  readonly content: ContentRows;
  /** `null` while the empty floor is drawn. */
  readonly scene: SceneRows | null;
  /** `null` until a block holds the page's own soldier. */
  readonly soldier: SoldierRows | null;
  readonly gun: GunRows;
  /** The gun in his hand, by its id in the content. */
  readonly gunName: string;
  /** The ids of the guns the match plays other numbers for than their content's, by the live gun panel, or "": a reading then says so. */
  readonly gunTuned: string;
  readonly reload: ReloadRows;
  readonly shots: ShotRows;
  readonly dummies: DummyRows;
  /** How many soldiers the newest block says the match holds. */
  readonly soldiers: number;
  /** How far between the two blocks the last frame was drawn: 0 is the older, 1 the newer. */
  readonly blend: number;
  /** The drawn camera's turn about the soldier as the last frame eased it, in radians (the picture's `cameraYaw`). */
  readonly cameraYaw: number;
  /**
   * What the picture reads back from what it draws (its `drawnOwnTurn`, `drawnSegments` and `drawnLensDeg`): the turn the
   * page's own soldier's figure stands at, in radians (`null` while he has none), how many segments of the sights' line
   * are drawn, and the angle the last frame was drawn at, his gun's kick in it. The browser tests hold the page's turn,
   * the line and the kick by them.
   */
  readonly drawnOwnTurn: number | null;
  readonly drawnSegments: number | null;
  readonly drawnLensDeg: number | null;
  readonly replay: ReplayRows;
}

/** The replay in words: the readout's line and the report's first row say the same. */
function replayWords(replay: ReplayRows): string {
  if (replay === "none") return "not run";
  if (replay === "running") return "running";
  const verdict = replay.firstDifference === null ? "hashes equal" : `the hashes differ from step ${replay.firstDifference}`;
  return `${verdict} · ${replay.steps} steps · ${replay.ignoredPosts} posts ignored`;
}

/** The soldier in words, for the readout: where he is, how fast, on what, and his stamina. */
function soldierWords(soldier: SoldierRows | null): string {
  if (soldier === null) return "none yet";
  const stamina = `stamina ${Math.round(soldier.stamina * 100)} %${soldier.sprintLocked ? " (sprint locked)" : ""}`;
  const place = `${fixed(soldier.x, 2)}, ${fixed(soldier.y, 2)}, ${fixed(soldier.z, 2)}`;
  const pace = `${soldier.sprinting ? " · sprinting" : ""}${soldier.aiming ? " · aiming" : ""}`;
  return `at ${place} · ${fixed(soldier.speed, 2)} m/s · ${soldier.grounded ? "on the ground" : "in the air"}${pace} · ${stamina}`;
}

/** His rounds and reloads in words: the rounds now, whether one runs, and how many began and were hit. */
function reloadWords(reload: ReloadRows): string {
  return `${reload.rounds} rounds${reload.rest > 0 ? ", loading" : ""} · reloads: ${reload.began} (${reload.hits} hit)`;
}

/** The gun in words, for the readout: its name, its state now, and the waits after a sprint or a swap that the page saw end. */
function gunWords(gun: GunRows, name: string): string {
  const last = gun.waits === 0 ? "none yet" : `${gun.lastWaitTicks} ticks`;
  return `${gun.state === "none" ? "none yet" : `${name} ${gun.state}`} · waits: ${gun.waits} · last wait: ${last}`;
}

/** The shots in words, for the readout: how many came, were drawn, went unplayed or were cut, were heard, and the click-to-flash time. */
function shotWords(shots: ShotRows): string {
  const timed =
    shots.clickToFlashCount === 0
      ? "no reading yet"
      : `${ms(shots.clickToFlash)} (median ${ms(shots.clickToFlashMedian)} of ${shots.clickToFlashCount})`;
  return `${shots.taken} taken · ${shots.drawn} drawn · ${shots.unplayed} unplayed · ${shots.cut} cut · ${shots.crosses} hits (${shots.headCrosses} on a head) · ${shots.heard} heard · click to flash: ${timed}`;
}

/**
 * The dummies in words, for the end of the soldiers' line: how many, how many down, the first one's health, and the
 * falls and returns; nothing in a match that never held one. Not a line of their own: the readout lies over the
 * picture's whole width, and a line more would cover the places just below it that the browser tests put the cursor on.
 */
function dummyWords(dummies: DummyRows): string {
  if (dummies.count === 0 && dummies.falls === 0) return "";
  const health = dummies.firstHealth === null ? "none" : fixed(dummies.firstHealth, 2);
  return ` · dummies: ${dummies.count} (${dummies.down} down) · first's health: ${health} · falls: ${dummies.falls} · returns: ${dummies.returns}`;
}

/** A point in metres, to the centimetre. */
function pointWords(point: readonly [number, number, number] | null): string {
  return point === null ? "none yet" : point.map((part) => fixed(part, 2)).join(", ");
}

/** The content in words, for the readout. */
function contentWords(content: ContentRows): string {
  if (content === "holding") return "waiting for the loader";
  if (content === "none") return "not read, the match stopped first";
  if (content === "refused") return "read and refused by the page, the notice says why";
  return content.map(({ path, format, version }) => `${path} ${format} ${version}`).join(" · ");
}

/**
 * A number with a fixed count of decimals. A value that rounds to zero prints as zero, never as "-0.00": two clocks
 * that the browser rounds can put a difference a hair under 0.
 */
export function fixed(value: number, digits: number): string {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? text.replace("-", "") : text;
}

const ms = (value: number): string => (Number.isFinite(value) ? `${fixed(value, 2)} ms` : "no reading yet");

/** Presses that did not come back or came back unmade, in words; none are named before the keys have been quiet for a moment. */
function lostWords(lost: number | null, doubled: number | null): string {
  return lost === null || doubled === null ? "(counting)" : `${lost} lost · ${doubled} doubled`;
}

/** Why this backend runs: a fallback that was asked for reads differently from one the browser fell back to. */
function backendLine(data: ReportData): string {
  const why =
    data.picture.backend === "WebGPU"
      ? ""
      : data.forceWebGL
        ? ", asked for by ?backend=webgl"
        : data.webgpuOffered
          ? ", because WebGPU did not start"
          : ", because this browser offers no WebGPU";
  return `backend: ${data.picture.backend}${why}${data.picture.adapter === "" ? "" : ` (${data.picture.adapter})`}`;
}

/** The readout's lines: what a person checks by eye. */
export function readoutLines(data: ReportData): string[] {
  const pause = data.lastPause;
  return [
    backendLine(data),
    `ticks: ${data.tick} at ${data.tickHz} a second · blocks: ${data.blocks} of ${data.blockBytes} bytes`,
    `frames: ${fixed(data.fps, 1)} a second · frame time ${ms(data.frameP50)} (p99 ${ms(data.frameP99)})`,
    `messages: sent ${data.messages.sent} · received ${data.messages.received} · refused ${data.messages.refused}`,
    `content: ${contentWords(data.content)}`,
    data.scene === null
      ? "scene: empty"
      : `scene: ${data.scene.map} · ${data.scene.boxes} boxes · ${data.scene.ramps} ramps · ${data.scene.regions} regions`,
    `soldier: ${soldierWords(data.soldier)}`,
    `aim: ${pointWords(data.soldier?.aim ?? null)} · soldiers: ${data.soldiers} · blend: ${fixed(data.blend, 2)}${dummyWords(data.dummies)}`,
    // His rounds and reloads on the gun's own line: a line more would lay the readout over more of the picture.
    `gun: ${gunWords(data.gun, data.gunName)} · ${reloadWords(data.reload)}${data.gunTuned === "" ? "" : ` · tuned live: ${data.gunTuned}`}`,
    `shots: ${shotWords(data.shots)}`,
    `presses: ${data.presses.made} made · ${data.presses.echoed} echoed · ${lostWords(data.presses.lost, data.presses.doubled)}`,
    `errors: ${data.errors}${data.lastError === "" ? "" : ` (last: ${data.lastError})`}`,
    pause === null
      ? "last pause: none yet"
      : `last pause: ${fixed(pause.hiddenMs / 1000, 1)} s hidden · ticks while hidden: ${pause.ticksWhileHidden} (a match that ran on: about ${Math.round((pause.hiddenMs / 1000) * data.tickHz)})`,
    `isolation: ${data.header.crossOriginIsolated ? "yes" : "no"} · commit: ${data.header.commit}`,
    // The replay's line stands only once a replay was asked for: the readout stays as short as it was.
    ...(data.replay === "none" ? [] : [`replay: ${replayWords(data.replay)}`]),
  ];
}

/** The copy report: the readout's lines, then every number with its name, one per line, as plain text. */
export function formatReport(data: ReportData): string {
  const rows: [string, string | number | boolean][] = [
    ["commit", data.header.commit],
    ["run", data.header.label === "" ? "(none)" : data.header.label],
    ["at", data.header.at],
    ["browser", data.header.userAgent],
    ["display", data.header.display],
    ["hardwareConcurrency", data.header.hardwareConcurrency],
    ["crossOriginIsolated", data.header.crossOriginIsolated],
    ["backend", data.picture.backend],
    ["adapter", data.picture.adapter === "" ? "(not given)" : data.picture.adapter],
    ["forceWebGL", data.forceWebGL],
    ["webgpuOffered", data.webgpuOffered],
    ["timestampQuery", data.picture.timestampQuery],
    ...Object.entries(data.counters).map(([name, value]): [string, number] => [`render.${name}`, value]),
    ["tick", data.tick],
    ["tickHz", data.tickHz],
    ["blocks", data.blocks],
    ["blockBytes", data.blockBytes],
    ["inputPosts", data.posts],
    ["messages.sent", data.messages.sent],
    ["messages.received", data.messages.received],
    ["messages.refused", data.messages.refused],
    ["postUsed", data.postUsed],
    ["olderPosts", data.olderPosts],
    ["wrongKeys", data.wrongKeys],
    ["keys.bound", data.keys],
    ["presses.made", data.presses.made],
    ["presses.echoed", data.presses.echoed],
    ["presses.lost", data.presses.lost ?? "(counting)"],
    ["presses.doubled", data.presses.doubled ?? "(counting)"],
    ["releases.made", data.releases.made],
    ["releases.echoed", data.releases.echoed],
    ["releases.doubled", data.releases.doubled],
    ["keyToTickP50", ms(data.keyToTickP50)],
    ["keyToTickP95", ms(data.keyToTickP95)],
    ["keyToTickCount", data.keyToTickCount],
    ["frames", data.frames],
    ["fps", fixed(data.fps, 2)],
    ["frameP50", ms(data.frameP50)],
    ["frameP99", ms(data.frameP99)],
    ["deliveryP50", ms(data.deliveryP50)],
    ["deliveryP95", ms(data.deliveryP95)],
    ["errors", data.errors],
    ["lastError", data.lastError === "" ? "(none)" : data.lastError],
    ["pauses", data.pauses],
    ["lastPauseHiddenMs", data.lastPause === null ? "(none)" : fixed(data.lastPause.hiddenMs, 0)],
    ["lastPauseTicksWhileHidden", data.lastPause === null ? "(none)" : data.lastPause.ticksWhileHidden],
    ...(typeof data.content === "string"
      ? [["content", data.content] as [string, string]]
      : data.content.map(({ path, format, version }): [string, string] => [`content.${path}`, `${format} ${version}`])),
    ...(data.scene === null
      ? [["scene", "(empty)"] as [string, string]]
      : [
          ["scene.map", data.scene.map] as [string, string],
          ["scene.boxes", data.scene.boxes] as [string, number],
          ["scene.ramps", data.scene.ramps] as [string, number],
          ["scene.regions", data.scene.regions] as [string, number],
        ]),
    ...(data.soldier === null
      ? [["soldier", "(none yet)"] as [string, string]]
      : [
          ["soldier.x", fixed(data.soldier.x, 3)] as [string, string],
          ["soldier.y", fixed(data.soldier.y, 3)] as [string, string],
          ["soldier.z", fixed(data.soldier.z, 3)] as [string, string],
          ["soldier.facing", fixed(data.soldier.facing, 3)] as [string, string],
          ["soldier.speed", fixed(data.soldier.speed, 3)] as [string, string],
          ["soldier.grounded", data.soldier.grounded] as [string, boolean],
          ["soldier.sprinting", data.soldier.sprinting] as [string, boolean],
          ["soldier.aiming", data.soldier.aiming] as [string, boolean],
          ["soldier.stamina", fixed(data.soldier.stamina, 3)] as [string, string],
          ["soldier.sprintLocked", data.soldier.sprintLocked] as [string, boolean],
          ["soldier.aim", pointWords(data.soldier.aim)] as [string, string],
        ]),
    ["gun.name", data.gunName],
    ["gun.state", data.gun.state],
    ["gun.waits", data.gun.waits],
    ["gun.lastWaitTicks", data.gun.waits === 0 ? "(none)" : data.gun.lastWaitTicks],
    ["gun.tunedLive", data.gunTuned === "" ? "(none)" : data.gunTuned],
    ...Object.entries(data.reload).map(([name, value]): [string, number] => [`reload.${name}`, value]),
    ["shots.taken", data.shots.taken],
    ["shots.drawn", data.shots.drawn],
    ["shots.unplayed", data.shots.unplayed],
    ["shots.cut", data.shots.cut],
    ["shots.crosses", data.shots.crosses],
    ["shots.headCrosses", data.shots.headCrosses],
    ["shots.heard", data.shots.heard],
    ["shots.unheard", data.shots.unheard],
    ["shots.clickToFlash", ms(data.shots.clickToFlash)],
    ["shots.clickToFlashMedian", ms(data.shots.clickToFlashMedian)],
    ["shots.clickToFlashCount", data.shots.clickToFlashCount],
    ["soldiers", data.soldiers],
    ["blend", fixed(data.blend, 3)],
    ["cameraYaw", fixed(data.cameraYaw, 3)],
    ["drawnOwnTurn", data.drawnOwnTurn === null ? "(none)" : fixed(data.drawnOwnTurn, 3)],
    ["drawnSegments", data.drawnSegments ?? "(none)"],
    ["drawnLensDeg", data.drawnLensDeg === null ? "(none)" : fixed(data.drawnLensDeg, 3)],
    ["replay", replayWords(data.replay)],
    ["dummies.count", data.dummies.count],
    ["dummies.down", data.dummies.down],
    ["dummies.firstHealth", data.dummies.firstHealth === null ? "(none)" : fixed(data.dummies.firstHealth, 2)],
    ["dummies.falls", data.dummies.falls],
    ["dummies.returns", data.dummies.returns],
    ...(data.worker === null
      ? [["worker", "(no report yet)"] as [string, string]]
      : Object.entries(data.worker).map(([name, value]): [string, string | number | boolean] => [
          `worker.${name}`,
          typeof value === "number" && !Number.isInteger(value) ? fixed(value, 3) : value,
        ])),
  ];
  return ["Shamble Frontlines, first page: report", ...readoutLines(data), "", ...rows.map(([name, value]) => `${name}: ${value}`)].join("\n");
}
