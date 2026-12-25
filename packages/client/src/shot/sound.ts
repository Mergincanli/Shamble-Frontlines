// The shots' stand-in sounds (the shot, Shoot's first half; his listen decides them, SHOT-EARS (a)): for each gun one
// short burst of noise, worked out once in code into a Web Audio buffer, no sound file (GUN-WORK 6d). The noise comes from a
// generator of the page's own with a fixed seed, never `Math.random`, so the burst is the same on every page and a
// Node test knows its length, its peak and its level exactly. It is low and capped: at most a few bursts sound at
// once, and a shot past them is not heard, only counted. A browser plays nothing before the page is used, so the
// context is made, and resumed, on a press of fire; each later press resumes it again if the browser suspended it.

/** The sound's numbers (feel.json): stand-ins his listen decides. */
export interface SoundFeel {
  /** The burst's length, in seconds. */
  readonly sound_length_s: number;
  /** How fast it fades: the time in which it falls to about a third (1/e), in seconds. */
  readonly sound_decay_s: number;
  /** How much each sample keeps of the one before, 0 (plain noise) to below 1: higher is darker and softer. */
  readonly sound_smoothing: number;
  /** Its loudest sample, as a share of full scale. */
  readonly sound_peak: number;
  /** How many bursts may sound at once, both guns' together. */
  readonly sound_voices_most: number;
  /** The second gun's burst, the rifle's in all content there is: the same four numbers of its own. */
  readonly rifle_length_s: number;
  readonly rifle_decay_s: number;
  readonly rifle_smoothing: number;
  readonly rifle_peak: number;
  /** The reload's click: a burst of the same noise with a length, a fade and a peak of its own. */
  readonly click_length_s: number;
  readonly click_decay_s: number;
  readonly click_peak: number;
}

/** The noise generator's seed: a fixed number, so every page makes the same burst. */
export const NOISE_SEED = 0x5eed_5a07;

/**
 * The burst's samples at `sampleRate` samples a second: the generator's noise from `NOISE_SEED` (xorshift, 32 bits,
 * each word read as a number from -1 to 1), smoothed, under an envelope that falls by the feel's decay, then scaled
 * so that its loudest sample is the feel's peak.
 */
export function noiseBurst(sampleRate: number, feel: SoundFeel): Float32Array<ArrayBuffer> {
  const length = Math.max(1, Math.round(feel.sound_length_s * sampleRate));
  const samples = new Float32Array(length);
  const fall = Math.exp(-1 / (feel.sound_decay_s * sampleRate));
  let state = NOISE_SEED >>> 0;
  let smoothed = 0;
  let envelope = 1;
  let loudest = 0;
  for (let n = 0; n < length; n += 1) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    smoothed += (state / 0x8000_0000 - 1 - smoothed) * (1 - feel.sound_smoothing);
    samples[n] = smoothed * envelope;
    loudest = Math.max(loudest, Math.abs(samples[n] ?? 0));
    envelope *= fall;
  }
  const scale = loudest > 0 ? feel.sound_peak / loudest : 0;
  for (let n = 0; n < length; n += 1) samples[n] = (samples[n] ?? 0) * scale;
  return samples;
}

/**
 * The shots' sound on the page: the context and the bursts' buffers, made on the first press of fire, and one voice
 * for each shot begun while fewer than the feel's most sound. `make` makes the context: the browser's `AudioContext`,
 * or a stand-in in tests; a browser with no sound leaves the page silent.
 */
export class ShotSound {
  readonly #feel: SoundFeel;
  readonly #make: () => AudioContext;
  #context: AudioContext | null = null;
  #first: AudioBuffer | null = null;
  #second: AudioBuffer | null = null;
  #click: AudioBuffer | null = null;
  #clicks = 0;
  #silent = false;
  #voices = 0;
  #played = 0;
  #unheard = 0;
  /** A voice that ended: it lets go of its place. Made once. */
  readonly #ended = (event: Event): void => {
    this.#voices = Math.max(0, this.#voices - 1);
    (event.target as AudioNode | null)?.disconnect();
  };

  constructor(feel: SoundFeel, make: () => AudioContext = () => new AudioContext()) {
    this.#feel = feel;
    this.#make = make;
  }

  /** Shots heard so far, and shots not heard: no sound yet, the context not running, or every voice in use. */
  get played(): number {
    return this.#played;
  }

  get unheard(): number {
    return this.#unheard;
  }

  /** Clicks of a reload heard so far. */
  get clicks(): number {
    return this.#clicks;
  }

  /** How many bursts sound now. */
  get voices(): number {
    return this.#voices;
  }

  /**
   * A press of fire or of the reload's key, inside its event (a browser lets a page start its sound only there): the
   * first makes the context and the three buffers; each resumes a context the browser holds suspended.
   */
  wake(): void {
    if (this.#silent) return;
    let context = this.#context;
    if (context === null) {
      try {
        const made = this.#make();
        context = made;
        const feel = this.#feel;
        const rifle = { ...feel, sound_length_s: feel.rifle_length_s, sound_decay_s: feel.rifle_decay_s, sound_smoothing: feel.rifle_smoothing, sound_peak: feel.rifle_peak };
        const [first, second, click] = [feel, rifle, { ...feel, sound_length_s: feel.click_length_s, sound_decay_s: feel.click_decay_s, sound_peak: feel.click_peak }].map((of) => {
          const samples = noiseBurst(made.sampleRate, of);
          const filled = made.createBuffer(1, samples.length, made.sampleRate);
          filled.copyToChannel(samples, 0);
          return filled;
        });
        this.#context = context;
        this.#first = first ?? null;
        this.#second = second ?? null;
        this.#click = click ?? null;
      } catch {
        // No sound here: the page stays silent, and makes no second context on a later press.
        this.#silent = true;
        return;
      }
    }
    if (context.state === "suspended") void context.resume().catch(() => undefined);
  }

  /** A reload's click, at `rate` times its pitch: at most one a frame, so it takes no shot's voice. */
  click(rate: number): void {
    const context = this.#context;
    if (context === null || this.#click === null || context.state !== "running") return;
    const voice = context.createBufferSource();
    voice.buffer = this.#click;
    voice.playbackRate.value = rate;
    voice.connect(context.destination);
    voice.start();
    this.#clicks += 1;
  }

  /** The shots that began this frame, by the gun they left: each sounds its gun's burst while a voice is free, and is counted unheard otherwise. */
  play(first: number, second: number): void {
    this.#sound(this.#first, first);
    this.#sound(this.#second, second);
  }

  #sound(burst: AudioBuffer | null, count: number): void {
    for (let shot = 0; shot < count; shot += 1) {
      const context = this.#context;
      if (context === null || burst === null || context.state !== "running" || this.#voices >= this.#feel.sound_voices_most) {
        this.#unheard += 1;
        continue;
      }
      const voice = context.createBufferSource();
      voice.buffer = burst;
      voice.connect(context.destination);
      voice.addEventListener("ended", this.#ended, { once: true });
      voice.start();
      this.#voices += 1;
      this.#played += 1;
    }
  }
}
