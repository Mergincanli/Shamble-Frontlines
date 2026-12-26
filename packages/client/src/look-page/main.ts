// The look test page (EARLY-LOOK (a), PAINT-TEST): one stand-in turning in the game's camera at 1080p, the engine's
// hatching on the left beside the painted hatching on the right, the engine's inside lines on and off on each. It
// picks nothing: the pick is his. A development build writes it beside the player's page, a production build never
// (packages/client/scripts/build.mjs, and the look page's checks in build-checks.mjs). Text is set as text.
import "./look.css";
import { PICTURE } from "./camera.ts";
import { createLookPicture, HALVES, type LookPicture } from "./look-picture.ts";
import { RECESSES } from "./stand-in.ts";
import { DARK, GROUND, hatchedLightness, LINE_START, lightnessOf, linearOf, PAGE_VALUES, tonesOf } from "./values.ts";

/** The look page's mark on its page. The build checks look for it in the built files (build-checks.mjs, `LOOK_MARK`). */
export const LOOK_MARK = "shamble-look-page";

document.documentElement.dataset["look"] = LOOK_MARK;
const notice = document.getElementById("notice");
if (notice !== null) notice.hidden = true;
const status = document.getElementById("status");

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) throw new Error(`the page has no #${id}`);
  return found as T;
}

const say = (id: string, text: string): void => {
  element(id).textContent = text;
};

const hex = (colour: number): string => `#${colour.toString(16).padStart(6, "0").toUpperCase()}`;

/** A linear colour as sRGB #RRGGBB. */
const hexOfLinear = (linear: readonly number[]): string =>
  hex(linear.reduce((sum, value) => sum * 256 + Math.round(255 * Math.min(1, value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055)), 0));

/** The values the page shows, each with where it comes from: the decided ones say so, the rest are the page's own. */
function valueLines(): string[] {
  const [lit, , shadow, deepest] = tonesOf(PAGE_VALUES.bodyRed).map((tone) => tone as readonly [number, number, number]);
  const lightness = (tone: readonly [number, number, number] | undefined): string => lightnessOf(tone ?? [0, 0, 0]).toFixed(1);
  const hatched = (tone: readonly [number, number, number] | undefined): string => hatchedLightness(tone ?? [0, 0, 0]).toFixed(1);
  const crease = Math.round((Math.acos(PAGE_VALUES.creaseCos) * 180) / Math.PI);
  return [
    `Decided: outline ${LINE_START.outlinePx} px and inside lines ${LINE_START.insidePx} px at 1080p, the start values (LOOK_V2 §12)`,
    `Decided: ground ${hex(GROUND)}, dark parts ${hex(DARK)}, no large unit area under lightness 30 (LOOK_V2 §11, §18)`,
    `Body red ${hex(PAGE_VALUES.bodyRed)} (Q4); its lit tone, under the sun's tint, is ${hexOfLinear(lit ?? [0, 0, 0])}. Steel ${hex(PAGE_VALUES.steel)} (Q1)`,
    `Tones (Q2): edges ${PAGE_VALUES.toneEdges.join(", ")} on N·L, darkening ${PAGE_VALUES.toneScale.join(", ")}; the deepest ${hex(DARK)}; lightness of the shadow ${lightness(shadow)}, of the deepest ${lightness(deepest)}`,
    `Strokes (Q3): ${PAGE_VALUES.strokeSpacingM} m apart, ${Math.round(PAGE_VALUES.strokeShare * 100)} % ink, at ${PAGE_VALUES.strokeAngleDeg}°, ${hex(PAGE_VALUES.strokeColour)} (lightness ${lightness(linearOf(PAGE_VALUES.strokeColour))}); a hatched shadow averages lightness ${hatched(shadow)}, a hatched deepest tone ${hatched(deepest)}; where a period spans under about 2 px they fade to their mean ink`,
    `Painted recesses (Q5): ${RECESSES.length}, the ${RECESSES.join(", the ")}; and the undersides, which this camera does not see`,
    `Engine hatching where N·L is under ${PAGE_VALUES.hatchBelowNdotL}; the sun toward (${PAGE_VALUES.sunToward.join(", ")}), lit tint ${hex(PAGE_VALUES.litTint)}, shadow tint ${hex(PAGE_VALUES.shadowTint)}; no cast shadows, no occlusion`,
    `Inside lines: contours where one surface stands ${PAGE_VALUES.planeStepM} m in front of another's plane (outline width), creases where faces turn more than ${crease}° (inside width), none on faces seen nearly edge-on; each line centred on its edge; no multisampling`,
    "Q1 to Q5: answered by his Advisor on 25 December as these start values, defaults for his veto",
  ];
}

/** Frame intervals after the shaders have settled (the program count unchanged for 30 frames), the last 600. */
class Intervals {
  private readonly kept: number[] = [];
  private programs = -1;
  private still = 0;

  add(programs: number, intervalMs: number): void {
    if (programs !== this.programs) {
      this.programs = programs;
      this.still = 0;
      this.kept.length = 0;
      return;
    }
    this.still += 1;
    if (this.still <= 30) return;
    this.kept.push(intervalMs);
    if (this.kept.length > 600) this.kept.shift();
  }

  text(): string {
    if (this.kept.length === 0) return "frame intervals: still settling";
    const sorted = [...this.kept].sort((a, b) => a - b);
    const at = (share: number): string => (sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))] ?? 0).toFixed(1);
    return `frame intervals p50 ${at(0.5)} ms, p95 ${at(0.95)} ms, p99 ${at(0.99)} ms over ${sorted.length} frames`;
  }
}

function wire(picture: LookPicture, canvas: HTMLCanvasElement): void {
  const turning = element<HTMLInputElement>("turning");
  const speed = element<HTMLInputElement>("speed");
  const angle = element<HTMLInputElement>("angle");
  const oneToOne = element<HTMLInputElement>("one-to-one");
  const frame = element("frame");
  for (const way of HALVES) {
    const box = element<HTMLInputElement>(`inside-${way}`);
    picture.setInsideLines(way, box.checked);
    box.addEventListener("change", () => picture.setInsideLines(way, box.checked));
  }
  let turnDeg = Number(angle.value);
  angle.addEventListener("input", () => {
    turnDeg = Number(angle.value);
  });
  const fit = (): void => {
    frame.classList.toggle("one-to-one", oneToOne.checked);
    canvas.style.width = oneToOne.checked ? `${PICTURE.width / devicePixelRatio}px` : "";
  };
  oneToOne.addEventListener("change", fit);
  window.addEventListener("resize", fit);
  fit();
  const intervals = new Intervals();
  let last: number | null = null;
  picture.loop((time) => {
    const counts = picture.counters();
    if (last !== null) {
      const step = time - last;
      intervals.add(counts.programs, step);
      if (turning.checked) {
        turnDeg = (turnDeg + (Number(speed.value) * step) / 1000) % 360;
        angle.value = String(Math.floor(turnDeg));
      }
      if (Math.floor(time / 500) !== Math.floor(last / 500)) {
        const gpu = picture.gpuMs();
        say("frame-readout", `Draw calls ${counts.drawCalls}, triangles ${counts.triangles}, shader programs ${counts.programs}; ${intervals.text()}; GPU ${gpu === null ? "not timed" : `${gpu.toFixed(2)} ms`}.`);
        const scale = (canvas.getBoundingClientRect().width * devicePixelRatio) / PICTURE.width;
        say("scale", `The 1920 × 1080 picture is shown at ${scale.toFixed(2)} screen pixels to one picture pixel${Math.abs(scale - 1) < 0.005 ? " (1:1)" : ""}.`);
      }
    }
    last = time;
    picture.setTurn((turnDeg * Math.PI) / 180);
  });
}

async function run(): Promise<void> {
  const canvas = element<HTMLCanvasElement>("picture");
  const picture = createLookPicture();
  // The page reads nothing from its address (the sources test's ways in): WebGPU where the browser has it, else three's
  // own WebGL 2 fallback, and the backend line says which.
  const info = await picture.start(canvas, { forceWebGL: false, panelHost: null });
  element("look").hidden = false;
  say("backend", `Drawn with ${info.backend}${info.adapter === "" ? "" : ` on ${info.adapter}`}; GPU time ${info.timestampQuery ? "timed" : "not timed"}.`);
  const list = element("values");
  for (const line of valueLines()) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
  wire(picture, canvas);
  if (status !== null) status.textContent = "The look test page runs.";
}

run().catch((error: unknown) => {
  if (status !== null) status.textContent = `The look test page did not start: ${error instanceof Error ? error.message : String(error)}`;
});
