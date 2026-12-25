// The look test page's picture: two halves side by side, each the game's camera at rest on the same turning stand-in,
// the engine's hatching on the left and the painted hatching on the right. It is page-only and stays with the page at
// change-set 6 (render/ owns the game's renderer). It is typed by the interface file's Picture for the parts a page
// with no match can honour (EARLY-LOOK: "draws through its shape"), with the page's own controls beside them; main.ts
// reaches the drawing through this object alone.
import * as THREE from "three/webgpu";
import type { Picture, PictureInfo, RenderCounters } from "../picture.ts";
import { PICTURE, unitFraming } from "./camera.ts";
import { groundMaterial, type HatchWay, type InkLook, type LineControls, lineControls, lineOutput, scenePass, unitMaterial } from "./ink.ts";
import { buildStandIn } from "./stand-in.ts";
import { DARK, GROUND, INK, LINE_START, linearOf, PAGE_VALUES, tonesOf } from "./values.ts";

/** The halves, left to right. */
export const HALVES: readonly HatchWay[] = ["engine", "painted"];

/** The page's own controls, beside the interface's shape. */
export interface LookControls {
  /** Both stand-ins' turn about their upright, in radians. */
  setTurn(radians: number): void;
  /** The engine's inside lines on one half. */
  setInsideLines(way: HatchWay, on: boolean): void;
  /** The last timed frame's GPU time in milliseconds, or null where the backend times nothing. */
  gpuMs(): number | null;
}

export type LookPicture = Pick<Picture, "start" | "loop" | "counters" | "resize" | "stop"> & LookControls;

interface Half {
  readonly mesh: THREE.Mesh;
  readonly pass: THREE.PassNode;
  readonly pipeline: THREE.RenderPipeline;
  readonly controls: LineControls;
  readonly materials: readonly THREE.Material[];
  readonly geometries: readonly THREE.BufferGeometry[];
}

interface BackendLike {
  readonly isWebGPUBackend?: boolean;
  readonly device?: { readonly adapterInfo?: { readonly vendor: string; readonly architecture: string; readonly description: string } };
  readonly gl?: WebGL2RenderingContext;
}

/** The adapter as the browser names it (the game's picture reads it the same way, render/three-picture.ts). */
function adapterText(backend: BackendLike): string {
  const info = backend.device?.adapterInfo;
  if (info !== undefined) return [info.vendor, info.architecture, info.description].filter((part) => part).join(", ");
  const gl = backend.gl ?? null;
  const names = gl?.getExtension("WEBGL_debug_renderer_info") ?? null;
  return gl === null || names === null ? "" : String(gl.getParameter(names.UNMASKED_RENDERER_WEBGL));
}

/** The page's values, as the ink takes them. */
function inkLook(): InkLook {
  return {
    tones: [tonesOf(PAGE_VALUES.bodyRed), tonesOf(PAGE_VALUES.steel), tonesOf(DARK)],
    toneEdges: PAGE_VALUES.toneEdges,
    sunToward: PAGE_VALUES.sunToward,
    strokeColour: linearOf(PAGE_VALUES.strokeColour),
    strokeSpacingM: PAGE_VALUES.strokeSpacingM,
    strokeShare: PAGE_VALUES.strokeShare,
    strokeAngleDeg: PAGE_VALUES.strokeAngleDeg,
    hatchBelowNdotL: PAGE_VALUES.hatchBelowNdotL,
  };
}

export function createLookPicture(): LookPicture {
  const width = PICTURE.width / 2;
  const height = PICTURE.height;
  const halves = new Map<HatchWay, Half>();
  let renderer: THREE.WebGPURenderer | null = null;
  let timed = false;
  let lastGpu: number | null = null;

  const buildHalf = (to: THREE.WebGPURenderer, way: HatchWay): Half => {
    const view = unitFraming();
    const camera = new THREE.PerspectiveCamera(view.fovDeg, width / height, 1, 300);
    camera.position.set(...view.eye);
    camera.lookAt(...view.target);
    camera.updateMatrixWorld();
    const scene = new THREE.Scene();
    const groundShape = new THREE.PlaneGeometry(400, 400);
    groundShape.rotateX(-Math.PI / 2);
    const groundPaint = groundMaterial(linearOf(GROUND));
    const standIn = buildStandIn();
    const unitPaint = unitMaterial(way, inkLook());
    const mesh = new THREE.Mesh(standIn.geometry, unitPaint);
    scene.add(new THREE.Mesh(groundShape, groundPaint), mesh);
    const pass = scenePass(scene, camera, width, height);
    const controls = lineControls(LINE_START.outlinePx, LINE_START.insidePx);
    const edges = { planeStepM: PAGE_VALUES.planeStepM, creaseCos: PAGE_VALUES.creaseCos, edgeOnCos: PAGE_VALUES.edgeOnCos, ink: linearOf(INK) };
    const pipeline = new THREE.RenderPipeline(to, lineOutput(pass, camera, width, height, controls, edges));
    return { mesh, pass, pipeline, controls, materials: [groundPaint, unitPaint], geometries: [groundShape, standIn.geometry] };
  };

  /**
   * Each half's pipeline into its own viewport. Their quads cover the whole canvas, so nothing clears it: a clear made
   * outside a pipeline goes through the renderer's frame-buffer target and is copied over both halves (G3).
   */
  const drawBoth = (to: THREE.WebGPURenderer): void => {
    HALVES.forEach((way, at) => {
      const half = halves.get(way);
      if (half === undefined) return;
      to.setViewport(at * width, 0, width, height);
      half.pipeline.render();
    });
    to.setViewport(0, 0, PICTURE.width, PICTURE.height);
  };

  return {
    async start(canvas, options): Promise<PictureInfo> {
      const to = new THREE.WebGPURenderer({ canvas, antialias: false, forceWebGL: options.forceWebGL, trackTimestamp: true });
      await to.init();
      to.setPixelRatio(1);
      to.setSize(PICTURE.width, PICTURE.height, false);
      to.autoClear = false;
      renderer = to;
      for (const way of HALVES) halves.set(way, buildHalf(to, way));
      const backend = to.backend as unknown as BackendLike;
      timed = to.hasFeature("timestamp-query");
      return { backend: backend.isWebGPUBackend === true ? "WebGPU" : "WebGL 2 fallback", adapter: adapterText(backend), timestampQuery: timed };
    },
    loop(frame): void {
      const to = renderer;
      if (to === null) return;
      // Both halves first, then the page's frame, so the counters it reads are this frame's whole draw (E5, M2).
      void to.setAnimationLoop((time: number) => {
        drawBoth(to);
        frame(time);
        if (timed) {
          void to.resolveTimestampsAsync("render").then((ms) => {
            lastGpu = typeof ms === "number" ? ms : null;
          });
        }
      });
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
    resize(): void {
      // The picture stays 1920 x 1080 at pixel ratio 1, so the line widths are 1080p pixels; the page scales it to
      // the window and shows the scale it is drawn at.
    },
    stop(): void {
      const to = renderer;
      renderer = null;
      if (to === null) return;
      void to.setAnimationLoop(null);
      for (const half of halves.values()) {
        half.pipeline.dispose();
        half.pass.dispose();
        for (const material of half.materials) material.dispose();
        for (const geometry of half.geometries) geometry.dispose();
      }
      halves.clear();
      to.dispose();
    },
    setTurn(radians): void {
      for (const half of halves.values()) half.mesh.rotation.y = radians;
    },
    setInsideLines(way, on): void {
      const half = halves.get(way);
      if (half !== undefined) half.controls.insideOn.value = on ? 1 : 0;
    },
    gpuMs(): number | null {
      return timed ? lastGpu : null;
    },
  };
}
