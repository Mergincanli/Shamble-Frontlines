// The look test page (EARLY-LOOK (a), PAINT-TEST): one stand-in turning in the game's camera at 1080p, the engine's
// hatching on the left beside the painted hatching on the right, the engine's inside lines on and off on each. It
// picks nothing: the pick is his. A development build writes it beside the player's page, a production build never
// (packages/client/scripts/build.mjs, and the look page's checks in build-checks.mjs). Text is set as text.
import "./look.css";
import { PICTURE } from "./camera.ts";
import { createLookPicture, HALVES, type LookPicture } from "./look-picture.ts";
import { DARK, GROUND, LINE_START, OPEN_QUESTIONS, PAGE_VALUES } from "./values.ts";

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

/** The values the page shows, each with where it comes from. */
function valueLines(): string[] {
  return [
    `Outline ${LINE_START.outlinePx} px, inside lines ${LINE_START.insidePx} px at 1080p: the start values (LOOK_V2 §12)`,
    `Ground ${hex(GROUND)} and dark parts ${hex(DARK)}: decided (LOOK_V2 §11, §18)`,
    `Body red ${hex(PAGE_VALUES.bodyRed)}: the page's value (Q4)`,
    `Steel ${hex(PAGE_VALUES.steel)}: the page's value (Q1)`,
    `Tones: edges ${PAGE_VALUES.toneEdges.join(", ")} on N·L, darkening ${PAGE_VALUES.toneScale.join(", ")}: the page's values (Q2)`,
    `Strokes: ${PAGE_VALUES.strokeSpacingM} m apart, ${PAGE_VALUES.strokeShare * 100} % ink, at ${PAGE_VALUES.strokeAngleDeg}°, ${hex(PAGE_VALUES.strokeColour)}: the page's values (Q3)`,
    `Engine hatching where N·L is under ${PAGE_VALUES.hatchBelowNdotL}; no cast shadows: the page's values`,
    ...OPEN_QUESTIONS.map((question) => `Open: ${question}`),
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
  const info = await picture.start(canvas, { forceWebGL: new URLSearchParams(location.search).has("webgl"), panelHost: null });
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
