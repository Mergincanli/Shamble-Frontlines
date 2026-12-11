// The sketch's file (sketch.ts). `sketchSize` reads a PNG's and a JPEG's sides from their own first bytes alone: a JPEG's
// segments walked by their lengths, so an EXIF thumbnail's frame header is never read for the photo; every frame header
// a baseline, progressive or other JPEG carries; a file cut short, a wrong signature, a side of 0, a length under 2, the
// scan before any frame header or a frame header past the first MiB refused. `readSketch` with a decoder handed in: each
// cap at and just past, nothing decoded for a file refused, the type read from the bytes and never from the file's own,
// the decoded sides checked again, a large image shrunk once to DRAWN_SIDE and the full one closed, one within it never
// closed, the browser's failures in fixed sentences. `Sketch`: the one before closed when another comes in and on
// Remove, a file refused leaving the sketch as it was, a read that ends after a newer choice, a newer refused one or
// Remove closed and never put in.
import { describe, expect, test } from "vitest";
import type { Sides } from "../view/underlay.ts";
import { type Decode, DRAWN_SIDE, MAX_SKETCH_BYTES, MAX_SKETCH_PIXELS, MAX_SKETCH_SIDE, readSketch, SKETCH_NOT_IMAGE, SKETCH_TOO_BIG, SKETCH_TOO_LARGE, SKETCH_UNREAD, Sketch, sketchSize } from "./sketch.ts";

/** A PNG's first bytes: its signature, then IHDR first with these sides (its CRC left 0: nothing reads it before the decode). */
function png(width: number, height: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0, 0, 0, 0, 0, 0, 8, 2, 0, 0, 0]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

/** A JPEG segment: its marker, its length (which counts itself) and its payload. */
const segment = (marker: number, payload: readonly number[]): number[] => [0xff, marker, (payload.length + 2) >> 8, (payload.length + 2) & 0xff, ...payload];

/** A frame header's payload: precision 8, the height, the width, then three components. */
const frame = (width: number, height: number): number[] => [8, height >> 8, height & 0xff, width >> 8, width & 0xff, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1];

/** A JPEG's first bytes: its start, then these segments. */
const jpeg = (...segments: readonly (readonly number[])[]): Uint8Array<ArrayBuffer> => new Uint8Array([0xff, 0xd8, ...segments.flat()]);

const JFIF = segment(0xe0, [0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
const TABLES = segment(0xdb, [0, ...new Array<number>(64).fill(1)]);
/** A thumbnail as an EXIF block carries one: a whole small JPEG, its own frame header 160 by 120. */
const THUMBNAIL = [0xff, 0xd8, ...segment(0xc0, frame(160, 120)), 0xff, 0xd9];
const EXIF = segment(0xe1, [0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 0, ...THUMBNAIL]);

describe("sketchSize, from the file's own first bytes", () => {
  test("a PNG's sides come from IHDR, its first chunk, read unsigned", () => {
    expect(sketchSize(png(64, 32))).toEqual({ width: 64, height: 32 });
    expect(sketchSize(png(20_000, 1))).toEqual({ width: 20_000, height: 1 });
    expect(sketchSize(png(0x8000_0000, 1))).toEqual({ width: 2_147_483_648, height: 1 });
  });

  test("a PNG with a wrong signature, IHDR not first or not 13 bytes long, cut short or with a side of 0 has no size read", () => {
    const wrong = png(64, 32);
    wrong[1] = 0x51;
    const notFirst = png(64, 32);
    notFirst.set([0x74, 0x45, 0x58, 0x74], 12);
    const longer = png(64, 32);
    longer[11] = 14;
    for (const bytes of [wrong, notFirst, longer, png(64, 32).slice(0, 23), png(0, 32), png(64, 0)]) expect(sketchSize(bytes)).toBeNull();
  });

  test("a baseline JPEG's sides come from its frame header, height before width, the segments before it skipped by their lengths", () => {
    expect(sketchSize(jpeg(JFIF, TABLES, segment(0xc0, frame(4000, 3000)), segment(0xc4, [0, 1, 2])))).toEqual({ width: 4000, height: 3000 });
    expect(sketchSize(jpeg(JFIF, segment(0xc0, frame(1, 65_535))))).toEqual({ width: 1, height: 65_535 });
  });

  test("every frame header a JPEG may carry is read, progressive and lossless and arithmetic; DHT, JPG and DAC are none", () => {
    for (const marker of [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]) expect(sketchSize(jpeg(JFIF, segment(marker, frame(640, 480))))).toEqual({ width: 640, height: 480 });
    for (const marker of [0xc4, 0xc8, 0xcc]) expect(sketchSize(jpeg(segment(marker, frame(640, 480)), segment(0xc0, frame(64, 48))))).toEqual({ width: 64, height: 48 });
  });

  test("an EXIF block holding a thumbnail, and a comment holding one, are skipped whole: the photo's sides, never the thumbnail's", () => {
    const photo = jpeg(EXIF, segment(0xfe, THUMBNAIL), TABLES, segment(0xc2, frame(4032, 3024)));
    expect(sketchSize(photo)).toEqual({ width: 4032, height: 3024 });
    // The thumbnail's frame header is in those bytes, before the photo's: a scan for FF C0 would have read 160 by 120.
    const first = photo.findIndex((value, at) => value === 0xff && photo[at + 1] === 0xc0);
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(photo.findIndex((value, at) => value === 0xff && photo[at + 1] === 0xc2));
  });

  test("fill bytes before a marker are passed over, and markers with no length", () => {
    expect(sketchSize(new Uint8Array([0xff, 0xd8, 0xff, 0xff, ...JFIF, 0xff, 0xd0, 0xff, 0x01, ...segment(0xc0, frame(64, 48))]))).toEqual({ width: 64, height: 48 });
  });

  test("a JPEG cut short, with a side of 0, a length under 2, the scan or the end before any frame header has no size read", () => {
    const whole = jpeg(JFIF, segment(0xc0, frame(640, 480)));
    expect(sketchSize(whole)).toEqual({ width: 640, height: 480 });
    // Cut inside the JFIF block, then inside the frame header's length, its height and its width.
    for (const cut of [10, 22, 26, 28]) expect(sketchSize(whole.slice(0, cut))).toBeNull();
    expect(sketchSize(jpeg(JFIF, [0x12], segment(0xc0, frame(640, 480))))).toBeNull();
    expect(sketchSize(jpeg(JFIF, segment(0xc0, frame(640, 0))))).toBeNull();
    expect(sketchSize(jpeg(JFIF, segment(0xc0, frame(0, 480))))).toBeNull();
    expect(sketchSize(jpeg([0xff, 0xe0, 0, 1], segment(0xc0, frame(640, 480))))).toBeNull();
    for (const marker of [0xda, 0xd9, 0xd8]) expect(sketchSize(jpeg(JFIF, segment(marker, [1, 2, 3]), segment(0xc0, frame(640, 480))))).toBeNull();
    expect(sketchSize(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x00, 0xc0]))).toBeNull();
  });

  test("a frame header within the first MiB is read and one past it is not: the walk stops there", () => {
    // Each comment is 65,537 bytes: 15 of them leave the frame header inside the first MiB, 16 put it past.
    const comment = segment(0xfe, new Array<number>(65_533).fill(0x20));
    expect(sketchSize(jpeg(...new Array<number[]>(15).fill(comment), segment(0xc0, frame(640, 480))))).toEqual({ width: 640, height: 480 });
    expect(sketchSize(jpeg(...new Array<number[]>(16).fill(comment), segment(0xc0, frame(640, 480))))).toBeNull();
  });

  test("neither signature, or none at all: no size", () => {
    for (const bytes of [new TextEncoder().encode("not an image, only text that is long enough"), new Uint8Array(), new Uint8Array([0xff, 0xd8]), new Uint8Array([0x89, 0x50, 0x4e, 0x47])]) expect(sketchSize(bytes)).toBeNull();
  });
});

/** A bitmap a test's decoder makes: its sides, and whether it was closed. */
interface Made {
  readonly width: number;
  readonly height: number;
  closed: boolean;
  close(): void;
}

/** A decoder that decodes any file to `sides` and shrinks a bitmap to the size asked, keeping each call and each bitmap it made; `hold` makes a file's decode wait until it is let go. */
function decoder(sides: Sides, hold: Blob | null = null) {
  const calls: { readonly source: Blob | Made; readonly size: Sides | undefined }[] = [];
  const made: Made[] = [];
  let letGo = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    letGo = () => resolve();
  });
  const decode: Decode = async (source, size) => {
    calls.push({ source: source as Blob | Made, size });
    if (source === hold) await held;
    const bitmap: Made = { ...(size ?? sides), closed: false, close: () => void (bitmap.closed = true) };
    made.push(bitmap);
    return bitmap as unknown as ImageBitmap;
  };
  return { decode, calls, made, letGo: () => letGo() };
}

/** A file of these bytes, with the type a browser might guess for it. */
const file = (bytes: Uint8Array<ArrayBuffer>, type = ""): Blob => new Blob([bytes], { type });

describe("readSketch, with a decoder handed in", () => {
  test("a PNG in: decoded once, its own sides, drawn as it is up to DRAWN_SIDE and never closed", async () => {
    const { decode, calls, made } = decoder({ width: DRAWN_SIDE, height: 100 });
    const read = await readSketch(file(png(DRAWN_SIDE, 100)), decode);
    expect(read).toEqual({ ok: true, image: made[0], sides: { width: 4096, height: 100 } });
    expect(calls).toHaveLength(1);
    expect(made[0]?.closed).toBe(false);
  });

  test("a larger image is shrunk once to DRAWN_SIDE on its longer side, a side never under a pixel, and the full one closed", async () => {
    for (const [sides, drawn] of [
      [{ width: 8000, height: 6000 }, { width: 4096, height: 3072 }],
      [{ width: 3000, height: 6000 }, { width: 2048, height: 4096 }],
      [{ width: MAX_SKETCH_SIDE, height: 1 }, { width: 4096, height: 1 }],
    ] as const) {
      const { decode, calls, made } = decoder(sides);
      const read = await readSketch(file(png(sides.width, sides.height)), decode);
      expect(read).toEqual({ ok: true, image: made[1], sides });
      expect(calls[1]).toEqual({ source: made[0], size: drawn });
      expect(made.map((bitmap) => bitmap.closed)).toEqual([true, false]);
    }
  });

  test("the type comes from the file's bytes, never its own: a PNG called text is read, text called a PNG is refused undecoded", async () => {
    const { decode, calls } = decoder({ width: 64, height: 32 });
    expect((await readSketch(file(png(64, 32), "text/plain"), decode))?.ok).toBe(true);
    expect(await readSketch(file(new TextEncoder().encode("not an image at all"), "image/png"), decode)).toEqual({ ok: false, problem: SKETCH_NOT_IMAGE });
    expect(calls).toHaveLength(1);
  });

  test("a stuffed zero (FF 00) before the frame header is refused undecoded (SA-E4B-1): read as a length, it would hide the frame a decoder reads", async () => {
    // FF 00 taken as a segment 8 long lands on a 64 by 32 header inside a comment; a decoder passes over FF 00, reads that comment
    // whole and takes the 17,000 by 10 frame after it, which the caps refuse.
    const crafted = jpeg([0xff, 0x00, 0x00, 0x08], segment(0xfe, [0xaa, 0xaa, ...segment(0xc0, [8, 0, 32, 0, 64, 1, 1, 0x11, 0])]), JFIF, segment(0xc0, frame(17_000, 10)));
    expect(sketchSize(crafted)).toBeNull();
    const { decode, calls } = decoder({ width: 17_000, height: 10 });
    expect(await readSketch(file(crafted, "image/jpeg"), decode)).toEqual({ ok: false, problem: SKETCH_NOT_IMAGE });
    expect(calls).toHaveLength(0);
  });

  test("each cap at and just past: the file's bytes, a side and the pixels; nothing decoded for a file refused", async () => {
    const rest = new Uint8Array(MAX_SKETCH_BYTES - 33);
    const atCaps = [file(png(MAX_SKETCH_SIDE, 100)), file(png(100, MAX_SKETCH_SIDE)), file(png(10_000, 5_000)), new Blob([png(64, 32), rest])];
    expect(10_000 * 5_000).toBe(MAX_SKETCH_PIXELS);
    for (const at of atCaps) {
      const header = sketchSize(new Uint8Array(await at.slice(0, 33).arrayBuffer()));
      const { decode } = decoder(header ?? { width: 1, height: 1 });
      expect((await readSketch(at, decode))?.ok).toBe(true);
    }
    const past: [Blob, string][] = [
      [file(png(MAX_SKETCH_SIDE + 1, 100)), SKETCH_TOO_LARGE],
      [file(png(100, MAX_SKETCH_SIDE + 1)), SKETCH_TOO_LARGE],
      [file(png(10_001, 5_000)), SKETCH_TOO_LARGE],
      [new Blob([png(64, 32), rest, new Uint8Array(1)]), SKETCH_TOO_BIG],
      [file(jpeg(JFIF, segment(0xc0, frame(640, 480))).slice(0, 26)), SKETCH_NOT_IMAGE],
    ];
    for (const [over, problem] of past) {
      const { decode, calls } = decoder({ width: 64, height: 32 });
      expect(await readSketch(over, decode)).toEqual({ ok: false, problem });
      expect(calls).toHaveLength(0);
    }
  });

  test("the decoded sides are checked again: a header that lies is caught, its bitmap closed", async () => {
    for (const sides of [
      { width: MAX_SKETCH_SIDE + 1, height: 1 },
      { width: 10_001, height: 5_000 },
    ]) {
      const { decode, calls, made } = decoder(sides);
      expect(await readSketch(file(png(100, 100)), decode)).toEqual({ ok: false, problem: SKETCH_TOO_LARGE });
      expect(calls).toHaveLength(1);
      expect(made[0]?.closed).toBe(true);
    }
  });

  test("the browser's failures are fixed sentences, never its words: a file that cannot be read, a decode or a shrink that fails", async () => {
    const failing: Decode = () => Promise.reject(new Error("the browser's own words"));
    expect(await readSketch(file(png(64, 32)), failing)).toEqual({ ok: false, problem: SKETCH_UNREAD });
    const gone = { size: 33, slice: () => ({ arrayBuffer: () => Promise.reject(new Error("the file is gone")) }) } as unknown as Blob;
    const { decode, calls } = decoder({ width: 64, height: 32 });
    expect(await readSketch(gone, decode)).toEqual({ ok: false, problem: SKETCH_UNREAD });
    expect(calls).toHaveLength(0);
    // The shrink fails: the full bitmap is closed all the same.
    const full: Made = { width: 8000, height: 6000, closed: false, close: () => void (full.closed = true) };
    const shrinkFails: Decode = (_source, size) => (size === undefined ? Promise.resolve(full as unknown as ImageBitmap) : Promise.reject(new Error("out of memory")));
    expect(await readSketch(file(png(8000, 6000)), shrinkFails)).toEqual({ ok: false, problem: SKETCH_UNREAD });
    expect(full.closed).toBe(true);
  });

  test("no longer wanted after a wait: nothing more decoded, every bitmap made closed, nothing said", async () => {
    let wanted = true;
    const after = decoder({ width: 8000, height: 6000 });
    const asked = readSketch(file(png(8000, 6000)), after.decode, () => wanted);
    wanted = false;
    expect(await asked).toBeNull();
    expect(after.calls).toHaveLength(0);
    // Unwanted once the decode is done, and once the shrink is.
    for (const at of [1, 2]) {
      const { decode, calls, made } = decoder({ width: 8000, height: 6000 });
      const wait: Decode = async (source, size) => {
        const bitmap = await decode(source, size);
        if (calls.length === at) wanted = false;
        return bitmap;
      };
      wanted = true;
      expect(await readSketch(file(png(8000, 6000)), wait, () => wanted)).toBeNull();
      expect(made.map((bitmap) => bitmap.closed)).toEqual(new Array<boolean>(at).fill(true));
    }
  });
});

describe("Sketch, one bitmap at a time", () => {
  test("the one before is closed when another comes in, and on Remove", async () => {
    const { decode, made } = decoder({ width: 64, height: 32 });
    const sketch = new Sketch(decode);
    await sketch.choose(file(png(64, 32)));
    expect(sketch.image).toBe(made[0]);
    await sketch.choose(file(png(64, 32)));
    expect(sketch.image).toBe(made[1]);
    expect(made.map((bitmap) => bitmap.closed)).toEqual([true, false]);
    sketch.remove();
    expect(sketch.image).toBeNull();
    expect(made[1]?.closed).toBe(true);
  });

  test("a file refused leaves the sketch as it was", async () => {
    const { decode, made } = decoder({ width: 64, height: 32 });
    const sketch = new Sketch(decode);
    await sketch.choose(file(png(64, 32)));
    expect(await sketch.choose(file(new TextEncoder().encode("text")))).toEqual({ ok: false, problem: SKETCH_NOT_IMAGE });
    expect(sketch.image).toBe(made[0]);
    expect(made[0]?.closed).toBe(false);
  });

  test("a read that ends after a newer choice, a newer refused one or Remove is closed and never put in", async () => {
    for (const newer of ["choice", "refused", "remove"] as const) {
      const slow = file(png(64, 32));
      const { decode, calls, made, letGo } = decoder({ width: 64, height: 32 }, slow);
      const sketch = new Sketch(decode);
      const first = sketch.choose(slow);
      // The slow file's decode has begun before the newer step comes.
      for (let tries = 0; calls.length === 0 && tries < 200; tries += 1) await new Promise((resolve) => setTimeout(resolve, 1));
      expect(calls).toHaveLength(1);
      if (newer === "choice") expect((await sketch.choose(file(png(64, 32))))?.ok).toBe(true);
      else if (newer === "refused") expect((await sketch.choose(file(new TextEncoder().encode("text"))))?.ok).toBe(false);
      else sketch.remove();
      letGo();
      expect(await first).toBeNull();
      const late = made.find((bitmap) => bitmap !== sketch.image);
      expect(late?.closed).toBe(true);
      expect(sketch.image).toBe(newer === "choice" ? made.find((bitmap) => !bitmap.closed) : null);
    }
  });
});
