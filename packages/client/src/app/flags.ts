/** What the address and the build ask of this run. */
export interface Flags {
  /** A development build: the readout, the copy report and the measuring flags exist. */
  readonly devtools: boolean;
  /** `?backend=webgl`: use the WebGL 2 fallback even where WebGPU exists. */
  readonly forceWebGL: boolean;
  /** `?pad=<bytes>`: pad the block for the hand-off readings. Development builds only; else 0. */
  readonly padBytes: number;
  /** `?run=<label>`: a label for this run in the report. Development builds only; else empty. */
  readonly runLabel: string;
  /**
   * `?replay-steps=<n>`: how many steps the "Replay lane-walk" button replays, from the first; 0 is the whole
   * recording. One to six digits and nothing else; development builds only; else 0.
   */
  readonly replaySteps: number;
}

/** The most padding the page asks for: the writer's own cap, 1 MiB. */
const MAX_PAD_BYTES = 1 << 20;

/** Reads the flags from the address's query (`location.search`). Anything it does not know is ignored. */
export function readFlags(search: string, devtools: boolean): Flags {
  const query = new URLSearchParams(search);
  const pad = Number(query.get("pad") ?? "0");
  const label = query.get("run") ?? "";
  // Digits alone, as the label is held to its own signs: `Number` would also take "1e5", "0x10" and " 7 ".
  const steps = query.get("replay-steps") ?? "";
  return {
    devtools,
    forceWebGL: query.get("backend") === "webgl",
    padBytes: devtools && Number.isInteger(pad) && pad >= 0 && pad <= MAX_PAD_BYTES ? pad : 0,
    runLabel: devtools && /^[\w-]{1,40}$/.test(label) ? label : "",
    replaySteps: devtools && /^[0-9]{1,6}$/.test(steps) ? Number(steps) : 0,
  };
}
