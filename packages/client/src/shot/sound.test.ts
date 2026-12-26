import { expect, test, vi } from "vitest";
import feel from "./feel.json";
import { NOISE_SEED, noiseBurst, ShotSound } from "./sound.ts";

// The shot's stand-in sound (sound.ts), held without a speaker: the burst's length, peak and level as exact numbers
// (its noise comes from the page's own generator with a fixed seed, never `Math.random`), and the voices it plays on
// a stand-in for the browser's context: none before the first press of fire, at most the feel's few at once, a
// voice freed when it ends, and a page with no sound silent and unharmed.

/** The burst's loudest sample and its level (the root of its mean square). */
function measure(samples: Float32Array): { peak: number; level: number } {
  let peak = 0;
  let sum = 0;
  for (const sample of samples) {
    peak = Math.max(peak, Math.abs(sample));
    sum += sample * sample;
  }
  return { peak, level: Math.sqrt(sum / samples.length) };
}

test("the rifle's burst is another gun's: longer, louder and much darker than the SMG's, and as exact a number", () => {
  const { voices, make } = standIn();
  const sound = new ShotSound(feel, make);
  sound.wake();
  sound.play(1, 1);
  const [smg, rifle] = voices.map((voice) => (voice.buffer as { samples: Float32Array }).samples);
  if (smg === undefined || rifle === undefined) throw new Error("two shots, two voices");
  expect(Array.from(smg)).toEqual(Array.from(noiseBurst(48_000, feel)));
  // 0.3 s; its loudest sample the feel's 0.4; in the first 50 ms, the loudest of each, 5 dB over the SMG's.
  expect([rifle.length, measure(rifle).peak]).toEqual([14_400, Math.fround(0.4)]);
  const start = (burst: Float32Array): number => measure(burst.subarray(0, 2_400)).level;
  expect(20 * Math.log10(start(rifle) / start(smg))).toBeCloseTo(5.358917736906, 9);
  // Darker: in that time its noise crosses zero far less often.
  const crossings = (burst: Float32Array): number => burst.subarray(0, 2_400).reduce((sum, sample, n, all) => sum + (n > 0 && sample * (all[n - 1] ?? 0) < 0 ? 1 : 0), 0);
  expect([crossings(smg), crossings(rifle)]).toEqual([972, 366]);
  // It has faded to its end: no click where it stops.
  expect(Math.abs(rifle.at(-1) ?? 1)).toBeLessThan(0.004);
});

test("the burst is the same every time, from the page's own generator: its length, its peak and its level are known numbers", () => {
  expect(NOISE_SEED).toBe(0x5eed_5a07);
  const random = vi.spyOn(Math, "random");
  const burst = noiseBurst(48_000, feel);
  expect(random).not.toHaveBeenCalled();
  random.mockRestore();
  // 0.09 s at 48,000 samples a second; its loudest sample the feel's peak, exactly; its level about a sixth of that.
  expect(burst.length).toBe(4_320);
  const { peak, level } = measure(burst);
  expect(peak).toBe(0.25);
  expect(level).toBeCloseTo(0.044241978821510056, 15);
  expect(Array.from(noiseBurst(48_000, feel))).toEqual(Array.from(burst));
  // At the other common rate the burst lasts as long, and peaks the same.
  const other = noiseBurst(44_100, feel);
  expect([other.length, measure(other).peak]).toEqual([3_969, 0.25]);
  expect(measure(other).level).toBeCloseTo(0.044255411059252715, 15);
  // It fades: its last sample is far below its peak.
  expect(Math.abs(burst.at(-1) ?? 1)).toBeLessThan(0.001);
});

/** A stand-in for the browser's context: it counts what is made, and keeps each voice's listener for the test to end it. */
function standIn() {
  const ended: (() => void)[] = [];
  const voices: { started: number; disconnected: number; buffer: unknown; playbackRate: { value: number } }[] = [];
  const context = {
    sampleRate: 48_000,
    state: "suspended",
    destination: {},
    resumed: 0,
    buffers: 0,
    resume(): Promise<void> {
      this.resumed += 1;
      this.state = "running";
      return Promise.resolve();
    },
    createBuffer(_channels: number, length: number) {
      this.buffers += 1;
      const made = { length, samples: new Float32Array(0) as Float32Array, copyToChannel: (samples: Float32Array) => void (made.samples = samples) };
      return made;
    },
    createBufferSource() {
      const voice = {
        buffer: null as unknown,
        playbackRate: { value: 1 },
        started: 0,
        disconnected: 0,
        connect: () => undefined,
        disconnect(): void {
          voice.disconnected += 1;
        },
        addEventListener(_type: string, listener: (event: { target: unknown }) => void): void {
          ended.push(() => listener({ target: voice }));
        },
        start(): void {
          voice.started += 1;
        },
      };
      voices.push(voice);
      return voice;
    },
  };
  return { context, ended, voices, make: () => context as unknown as AudioContext };
}

test("no sound before the first press of fire; then at most the feel's few voices at once, each freed when it ends", () => {
  const { context, ended, voices, make } = standIn();
  const sound = new ShotSound(feel, make);
  // A shot before any press is not heard: the browser would refuse the sound.
  sound.play(1, 0);
  expect([sound.played, sound.unheard, context.buffers]).toEqual([0, 1, 0]);
  // The first press makes the context's three buffers, each gun's and the click's, and resumes the context.
  sound.wake();
  expect([context.buffers, context.resumed, context.state]).toEqual([3, 1, "running"]);
  // Five shots in one frame, two of a first gun and three of a second: three voices for both, two shots unheard.
  expect(feel.sound_voices_most).toBe(3);
  sound.play(2, 3);
  expect([sound.played, sound.unheard, sound.voices]).toEqual([3, 3, 3]);
  expect(voices.map((voice) => [voice.started, (voice.buffer as { length: number }).length])).toEqual([[1, 4_320], [1, 4_320], [1, 14_400]]);
  // One ends: its place is free, and it lets go of the output.
  ended[0]?.();
  expect([sound.voices, voices[0]?.disconnected]).toEqual([2, 1]);
  sound.play(0, 1);
  expect([sound.played, sound.voices]).toEqual([4, 3]);
  // A later press makes nothing new; a context the browser suspended again is resumed.
  sound.wake();
  context.state = "suspended";
  sound.wake();
  expect([context.buffers, context.resumed]).toEqual([3, 2]);
});

test("a reload's click is a short burst of its own at the pitch it is asked for, silent before the first press, and takes no shot's voice", () => {
  const { voices, make } = standIn();
  const sound = new ShotSound(feel, make);
  sound.click(1);
  expect([sound.clicks, voices.length]).toEqual([0, 0]);
  sound.wake();
  sound.click(feel.click_rate_hit);
  sound.play(1, 0);
  // 0.03 s of the click beside 0.09 s of the shot.
  expect(voices.map((voice) => [voice.started, (voice.buffer as { length: number }).length, voice.playbackRate.value])).toEqual([[1, 1_440, 0.3], [1, 4_320, 1]]);
  expect([sound.clicks, sound.played, sound.unheard, sound.voices]).toEqual([1, 1, 0, 1]);
  // Three pitches, one for each thing a click says.
  expect(new Set([feel.click_rate_began, feel.click_rate_ended, feel.click_rate_hit]).size).toBe(3);
});

test("a browser with no sound leaves the page silent: every shot unheard, nothing thrown, and no second try", () => {
  let tries = 0;
  const sound = new ShotSound(feel, () => {
    tries += 1;
    throw new Error("no audio here");
  });
  expect(() => sound.wake()).not.toThrow();
  sound.wake();
  sound.play(1, 1);
  sound.click(1);
  expect([sound.played, sound.unheard, sound.clicks, tries]).toEqual([0, 2, 0, 1]);
});
