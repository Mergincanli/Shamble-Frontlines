import * as THREE from "three/webgpu";
import type { Camera } from "@shamble/types";
import { FollowCamera, yawOf } from "../camera/follow.ts";
import { PLAIN_LINES_MOST, type Picture, type PictureInfo, type RenderCounters } from "../picture.ts";
import feel from "../shot/feel.json";
import { widenProjection } from "../shot/kick.ts";
import { blendRows, NONE, ownSlot, POSE, readHealth, ROWS, turnOwn } from "../soldier/rows.ts";
import { buildHealthBars, type HealthBars } from "./health-bars.ts";
import { readInventory } from "./inventory.ts";
import { rayThrough } from "./ray.ts";
import { dressedGround, type Ground, plainGround } from "./look.ts";
import { buildEmptyScene, buildMapFloor } from "./scene.ts";
import { buildSoldiers, type Soldiers } from "./soldiers.ts";

// Written into the code by the build (vite.config.mjs, `define`): the literal `false` in a production build, which
// cuts the development inventory out of it (the production scan checks that).
declare const __SHAMBLE_DEVTOOLS__: boolean;

/** The parts of three's two backends this file reads; its types do not name them. */
interface Backend {
  isWebGPUBackend?: boolean;
  device?: { adapterInfo?: { vendor?: string; architecture?: string; description?: string } };
  gl?: WebGL2RenderingContext | null;
}

/** The pixel ratio is followed up to this; a quality tier may lower it later. */
const MAX_PIXEL_RATIO = 2;
/**
 * The plain lines' colours, by `Picture.plainLines`' numbers (`PLAIN_LINE_PLAIN`, `PLAIN_LINE_RED`,
 * `PLAIN_LINE_DARK`, `PLAIN_LINE_TRACER`, `PLAIN_LINE_FLASH`, `PLAIN_LINE_HIT`): placeholders that decide nothing of the
 * look (the darker grey, the tracer's, the flash's and the hit cross's white are defaults for his veto). Each is three's
 * own conversion of the authored colour into the values it works in, which is what a material's colour holds: written
 * into a vertex's colour under a white material, the plain one draws as a material of that colour does.
 */
const PLAIN_LINE_COLOURS = [
  new THREE.Color(0xf2c230),
  new THREE.Color(0xe5342b),
  new THREE.Color(0x5c5c5c),
  new THREE.Color(0xffe9a8),
  new THREE.Color(0xfff6e0),
  new THREE.Color(0xffffff),
] as const;

/** The graphics adapter as the browser names it; empty when the browser gives nothing (every part may be hidden). */
function adapterText(backend: Backend): string {
  const info = backend.device?.adapterInfo;
  if (info !== undefined) return [info.vendor, info.architecture, info.description].filter((part) => part).join(", ");
  const gl = backend.gl ?? null;
  const names = gl?.getExtension("WEBGL_debug_renderer_info") ?? null;
  return gl === null || names === null ? "" : String(gl.getParameter(names.UNMASKED_RENDERER_WEBGL));
}

// three reports a lost device, an uncaptured WebGPU error and a shader that does not compile through its own
// console function only. Sent on to the browser's console as before, and each error also to the page's error
// event, so the page's error count sees it (ADR 0003: a device error is an error).
THREE.setConsoleFunction((type: "log" | "warn" | "error", message: string, ...rest: unknown[]) => {
  console[type](message, ...rest);
  if (type === "error") reportError(new Error(message));
});

/**
 * The picture on three.js's WebGPU renderer, which falls back to WebGL 2 by itself (ADR 0003 parts 1 to 4). It
 * waits for `renderer.init()` before the first frame and reports the backend that really runs.
 */
export function createThreePicture(): Picture {
  const { scene, camera, floor: emptyFloor } = buildEmptyScene();
  let ground: Ground = plainGround(emptyFloor);
  // The match's own things, from `setContent`: the map's floor, the stand-ins and the camera table's values (a copy:
  // no reference to the content is kept). The match's picture begins with the first frame the page's own soldier
  // is in: until then the floor that was drawn stays drawn, from the camera as it stood, so the map is never shown
  // from somewhere else for a few frames first (and what the renderer has drawn does not hang on when a block came).
  let waiting: Ground | null = null;
  let soldiers: Soldiers | null = null;
  let bars: HealthBars | null = null;
  let table: Camera | null = null;
  /** His body's height above his feet, from the match's content: the sights keep his head on screen. */
  let bodyHeight = 0;
  const poses = new Float32Array(ROWS * POSE);
  const health = new Uint32Array(ROWS);
  const follow = new FollowCamera();
  /** The row the camera follows: the page's own soldier's, or -1 while he has none. */
  let followed = -1;
  /** The row the last frame drew as the page's own soldier's, or -1: kept in a development build only, for `drawnOwnTurn`. */
  let ownRow = -1;
  /** The angle the last frame was drawn at, in degrees: kept in a development build only, for `drawnLensDeg`. */
  let lensDrawn = 0;
  let lastMs: number | null = null;
  let drawn = false;
  // The canvas's size in CSS pixels, at least one each way, for the cursor's place on it.
  let canvasWidth = 1;
  let canvasHeight = 1;
  // The plain lines: one object over two buffers made once, drawn only while a caller has given it segments, in one
  // draw call. A colour a vertex: three multiplies the material's colour by it, so the material is white. Drawn
  // over the scene: after everything else and without the depth test, so a wall between the camera and a segment
  // does not hide it. The shots' tracers and flashes are drawn here too, over walls as the aim line is (a default
  // for his veto). No other soldier fires yet; a tracer over a wall would show a shooter the wall hides, so before
  // one does, the shots take a depth-tested object of their own (docs/status/lane-1.md).
  const lines = new THREE.BufferGeometry();
  const linePoints = new THREE.Float32BufferAttribute(new Float32Array(PLAIN_LINES_MOST * 6), 3);
  const lineColours = new THREE.Float32BufferAttribute(new Float32Array(PLAIN_LINES_MOST * 6), 3);
  lines.setAttribute("position", linePoints);
  lines.setAttribute("color", lineColours);
  lines.setDrawRange(0, 0);
  const lineObject = new THREE.LineSegments(lines, new THREE.LineBasicNodeMaterial({ color: 0xffffff, vertexColors: true, depthTest: false, depthWrite: false }));
  lineObject.renderOrder = 1;
  lineObject.frustumCulled = false;
  lineObject.visible = false;
  scene.add(lineObject);
  let renderer: THREE.WebGPURenderer | null = null;
  let panelHost: HTMLElement | null = null;
  return {
    async start(canvas, options): Promise<PictureInfo> {
      panelHost = options.panelHost;
      renderer = new THREE.WebGPURenderer({ canvas, antialias: true, forceWebGL: options.forceWebGL });
      await renderer.init();
      const backend = renderer.backend as Backend;
      return {
        backend: backend.isWebGPUBackend === true ? "WebGPU" : "WebGL 2 fallback",
        adapter: adapterText(backend),
        timestampQuery: renderer.hasFeature("timestamp-query"),
      };
    },
    loop(onFrame): void {
      void renderer?.setAnimationLoop(onFrame);
    },
    setContent(content): void {
      waiting?.dispose();
      waiting = dressedGround(buildMapFloor(content.map));
      if (soldiers !== null) {
        scene.remove(soldiers.group);
        soldiers.dispose();
      }
      soldiers = buildSoldiers(content.bodyHeightM);
      bodyHeight = content.bodyHeightM;
      scene.add(soldiers.group);
      if (bars !== null) {
        scene.remove(bars.mesh);
        bars.dispose();
      }
      bars = buildHealthBars(feel, content.bodyHeightM, content.dummyHealth);
      scene.add(bars.mesh);
      // The picture's own copy, presets and all: the development panel changes it in place.
      const own: Camera = { ...content.camera, presets: content.camera.presets.map((preset) => ({ ...preset })) };
      table = own;
      follow.reset();
      followed = -1;
      if (__SHAMBLE_DEVTOOLS__ && panelHost !== null) {
        const host = panelHost;
        // The live camera panel, in a chunk of its own that a production build never holds.
        // A preset and the panel's reset place the camera at once and take the mouse's turn back, as in his sandbox.
        void import("../camera/panel.ts").then(({ mountPanel }) =>
          mountPanel(
            host,
            own,
            () => {
              follow.reset();
              follow.resetTurn();
            },
            follow,
          ),
        );
      }
    },
    inventory() {
      // The match's floor, also while it waits for the page's soldier: it is what the match is drawn on.
      return __SHAMBLE_DEVTOOLS__ ? readInventory((waiting ?? ground).floor) : null;
    },
    draw(frame): void {
      const seconds = lastMs === null ? 0 : (frame.timeMs - lastMs) / 1000;
      lastMs = frame.timeMs;
      if (soldiers !== null && table !== null) {
        blendRows(frame.older, frame.newer, frame.blend, poses);
        // The camera follows the page's own soldier where this frame draws him. When the one it follows changes,
        // it is placed at once, never slid across the map; while he is not there, it stays where it stood.
        const own = ownSlot(frame.newer);
        // His figure turns as the page's own aim has him, between the server's ticks; every other soldier's is the server's.
        turnOwn(poses, own, frame.ownTurn);
        const slot = own >= 0 && poses[own * POSE + 4] !== NONE ? own : -1;
        if (__SHAMBLE_DEVTOOLS__) ownRow = slot;
        if (slot >= 0) {
          if (waiting !== null) {
            scene.remove(ground.group);
            ground.dispose();
            scene.add(waiting.group);
            ground = waiting;
            waiting = null;
          }
          if (slot !== followed) {
            followed = slot;
            follow.reset();
          }
          const at = slot * POSE;
          const cursorX = (frame.cursorX / canvasWidth) * 2 - 1;
          const cursorY = 1 - (frame.cursorY / canvasHeight) * 2;
          // The sights and the mouse's turn first, so this frame's view already eases toward them.
          follow.sights(frame.aiming, camera.aspect, bodyHeight);
          follow.turnBy(frame.turnPixels, table);
          follow.update(seconds, poses[at] ?? 0, poses[at + 1] ?? 0, poses[at + 2] ?? 0, cursorX, cursorY, table);
          camera.position.set(follow.position[0] ?? 0, follow.position[1] ?? 0, follow.position[2] ?? 0);
          camera.lookAt(follow.look[0] ?? 0, follow.look[1] ?? 0, follow.look[2] ?? 0);
          if (camera.fov !== follow.lensDeg) {
            camera.fov = follow.lensDeg;
            camera.updateProjectionMatrix();
          }
          camera.updateMatrixWorld();
          drawn = true;
        }
        // No stand-in is drawn before the match's floor is: the soldiers come with the first frame of the match. His
        // own figure is grey, every other soldier's the second colour.
        if (waiting === null) {
          soldiers.place(poses, own, frame.jolt);
          readHealth(frame.newer, health);
          bars?.place(poses, health, own, camera);
        }
      }
      // His gun's kick widens this one drawing, about the cursor. The camera has its own lens back before anything
      // else reads it: the next frame's cursor ray and the follow camera know no kick.
      const kicked = frame.widen > 0;
      if (kicked) {
        widenProjection(camera.projectionMatrix.elements, frame.widen, (frame.cursorX / canvasWidth) * 2 - 1, 1 - (frame.cursorY / canvasHeight) * 2);
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      }
      renderer?.render(scene, camera);
      if (__SHAMBLE_DEVTOOLS__) lensDrawn = (Math.atan(1 / camera.projectionMatrix.elements[5]) * 360) / Math.PI;
      if (kicked) camera.updateProjectionMatrix();
    },
    cursorRay(x, y, out): boolean {
      return drawn && rayThrough(camera, (x / canvasWidth) * 2 - 1, 1 - (y / canvasHeight) * 2, out);
    },
    cameraYaw(): number {
      return table === null ? 0 : yawOf(table) + follow.turn;
    },
    plainLines(points, count, colours): void {
      const segments = Math.max(0, Math.min(PLAIN_LINES_MOST, Math.floor(count), Math.floor(points.length / 6), colours.length));
      for (let at = 0; at < segments * 6; at += 1) linePoints.array[at] = points[at] ?? 0;
      for (let segment = 0; segment < segments; segment += 1) {
        // A number the palette does not hold draws as the plain colour.
        const colour = PLAIN_LINE_COLOURS[colours[segment] ?? 0] ?? PLAIN_LINE_COLOURS[0];
        for (let at = segment * 6; at < segment * 6 + 6; at += 3) {
          lineColours.array[at] = colour.r;
          lineColours.array[at + 1] = colour.g;
          lineColours.array[at + 2] = colour.b;
        }
      }
      linePoints.needsUpdate = true;
      lineColours.needsUpdate = true;
      lines.setDrawRange(0, segments * 2);
      lineObject.visible = segments > 0;
    },
    drawnOwnTurn(): number | null {
      return __SHAMBLE_DEVTOOLS__ && soldiers !== null && ownRow >= 0 ? soldiers.drawnTurn(ownRow) : null;
    },
    drawnSegments(): number | null {
      // The lines object as it stands in the scene: two vertices a segment of its draw range, none while it is hidden.
      return __SHAMBLE_DEVTOOLS__ ? (lineObject.visible ? lines.drawRange.count / 2 : 0) : null;
    },
    drawnLensDeg(): number | null {
      return __SHAMBLE_DEVTOOLS__ ? lensDrawn : null;
    },
    counters(): RenderCounters {
      const info = renderer?.info;
      return {
        drawCalls: info?.render.drawCalls ?? 0,
        triangles: info?.render.triangles ?? 0,
        lines: info?.render.lines ?? 0,
        geometries: info?.memory.geometries ?? 0,
        textures: info?.memory.textures ?? 0,
        programs: info?.memory.programs ?? 0,
      };
    },
    resize(width, height, devicePixelRatio): void {
      renderer?.setPixelRatio(Math.min(devicePixelRatio, MAX_PIXEL_RATIO));
      renderer?.setSize(width, height, false);
      // The aspect is worked out from at least one pixel each way, so that a window of no width keeps it a positive
      // number (the canvas itself still takes the window's size).
      canvasWidth = Math.max(1, width);
      canvasHeight = Math.max(1, height);
      camera.aspect = canvasWidth / canvasHeight;
      camera.updateProjectionMatrix();
    },
    stop(): void {
      waiting?.dispose();
      waiting = null;
      soldiers?.dispose();
      soldiers = null;
      bars?.dispose();
      bars = null;
      lines.dispose();
      void renderer?.setAnimationLoop(null);
      void renderer?.dispose();
      renderer = null;
    },
  };
}
