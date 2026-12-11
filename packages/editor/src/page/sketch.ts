// The sketch's file (EDITOR_V2.md section 8, E4b; his LEVEL-B6, "A sketch image as see-through underlay"): a file he chose,
// decoded by the browser's `createImageBitmap` straight from the file, so no address of any kind is made for it and the
// page's policy needs nothing new (EDITOR_V2.md section 8, "an underlay image read from a chosen file"; serve.mjs sends
// img-src 'self'). Before any decode, the file's own first bytes say what it is and how large, never its name or the type
// the browser guessed (`sketchSize`): a PNG by its signature and IHDR, its first chunk; a JPEG by FF D8 FF and the frame
// header its segments lead to, walked by their lengths within its first MiB, so a thumbnail inside an EXIF block is never
// read for the photo. The caps keep a decoder's memory in hand: 32 MiB of file, 16,384 pixels a side and 50 million
// pixels, checked on the header and again on the decoded image, which is then drawn at most 4,096 pixels on its longer
// side, the full one closed. One sketch at a time (`Sketch`): the one before is closed when another comes in and on
// Remove, and a read that ends after a newer choice or Remove is closed, never shown. Nothing is fetched or stored, and
// the image never reaches the level, a play copy or the Worker. Every failure is a fixed sentence, never the browser's own
// words, and the file's name is never shown.
import type { Sides } from "../view/underlay.ts";

/** The largest file read: 32 MiB. */
export const MAX_SKETCH_BYTES = 32 * 1024 * 1024;
/** The longest side read, in pixels. */
export const MAX_SKETCH_SIDE = 16_384;
/** The most pixels read: a 50 megapixel phone photo passes. */
export const MAX_SKETCH_PIXELS = 50_000_000;
/** The longest side drawn, in pixels: a larger image is shrunk to it once, as it comes in. */
export const DRAWN_SIDE = 4_096;
/** The bytes of a file read before its decode: all that a JPEG's segments are walked through to its frame header. */
const HEAD_BYTES = 1024 * 1024;

/** The browser's decoder, handed in: the window's `createImageBitmap` on the file, or on a bitmap to shrink it to `size`; or a test's. */
export type Decode = (source: Blob | ImageBitmap, size?: Sides) => Promise<ImageBitmap>;

/** What a chosen file gives: the bitmap drawn and the image's own sides, or why not. */
export type ReadSketch = { readonly ok: true; readonly image: ImageBitmap; readonly sides: Sides } | { readonly ok: false; readonly problem: string };

/** A file that is no PNG or JPEG whose sides its first bytes give. */
export const SKETCH_NOT_IMAGE = "That file is not a PNG or a JPEG whose size the tool can read: choose a PNG or a JPEG.";
/** A file over MAX_SKETCH_BYTES. */
export const SKETCH_TOO_BIG = "That file is over 32 MiB: choose a smaller image.";
/** An image over MAX_SKETCH_SIDE on a side or over MAX_SKETCH_PIXELS. */
export const SKETCH_TOO_LARGE = "That image is over 16,384 pixels on a side or 50 million pixels: choose a smaller one.";
/** The browser could not read or decode the file. */
export const SKETCH_UNREAD = "The browser could not read that image: choose a PNG or a JPEG.";
/** Remove pressed. */
export const SKETCH_REMOVED = "The sketch is removed.";

/** The status line once the sketch is in, the image's own sides in pixels. */
export const sketchIn = (sides: Sides): string => `The sketch is in, ${sides.width} by ${sides.height} pixels, fitted into the bounds and half see-through; it is never saved.`;

/** Sides of at least a pixel each, or null. */
const sidesOf = (width: number, height: number): Sides | null => (width > 0 && height > 0 ? { width, height } : null);

/** Whether an image of `sides` is over a cap. */
const tooLarge = (sides: Sides): boolean => Math.max(sides.width, sides.height) > MAX_SKETCH_SIDE || sides.width * sides.height > MAX_SKETCH_PIXELS;

/** The sides an image over DRAWN_SIDE on its longer side is shrunk to, each at least a pixel; null for one drawn as it is. */
function shrunk(sides: Sides): Sides | null {
  const longer = Math.max(sides.width, sides.height);
  if (longer <= DRAWN_SIDE) return null;
  return { width: Math.max(1, Math.round((sides.width * DRAWN_SIDE) / longer)), height: Math.max(1, Math.round((sides.height * DRAWN_SIDE) / longer)) };
}

/** A PNG's signature, then its first chunk's length, 13, and its type, IHDR. */
const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52];

/** Whether a JPEG marker starts a frame header: SOF0 to SOF15, which are C0 to CF but DHT (C4), JPG (C8) and DAC (CC). */
const startsFrame = (marker: number): boolean => marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;

/** A PNG's or a JPEG's sides as its own first bytes give them; null for anything else, or for one whose sides they do not give. */
export function sketchSize(bytes: Uint8Array): Sides | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length >= 24 && PNG_HEAD.every((value, at) => bytes[at] === value)) return sidesOf(view.getUint32(16), view.getUint32(20));
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  const end = Math.min(bytes.length, HEAD_BYTES);
  for (let at = 2; at + 1 < end; ) {
    if (view.getUint8(at) !== 0xff) return null;
    const marker = view.getUint8(at + 1);
    // A fill byte before a marker; then TEM and RST0 to RST7, which carry no length.
    if (marker === 0xff) at += 1;
    else if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) at += 2;
    // A stuffed zero, which a decoder passes over (SA-E4B-1); a second start, the end or the scan's data: no frame header before them.
    else if (marker === 0x00 || marker === 0xd8 || marker === 0xd9 || marker === 0xda) return null;
    else {
      if (at + 4 > end) return null;
      const length = view.getUint16(at + 2);
      if (length < 2) return null;
      // The frame header: its precision, then the height, then the width.
      if (startsFrame(marker)) return length >= 8 && at + 9 <= end ? sidesOf(view.getUint16(at + 7), view.getUint16(at + 5)) : null;
      // Any other segment skipped whole by its length: an EXIF block and its thumbnail, a comment, a table.
      at += 2 + length;
    }
  }
  return null;
}

/**
 * A chosen file read: its type and sides from its first bytes and the caps, then decoded, the decoded sides checked again
 * and shrunk to be drawn, the full bitmap closed; or the fixed sentence for why not. A file refused is never decoded.
 * Null once `wanted` says no after a wait, every bitmap made closed: a newer choice or Remove came first.
 */
export async function readSketch(file: Blob, decode: Decode, wanted: () => boolean = () => true): Promise<ReadSketch | null> {
  if (file.size > MAX_SKETCH_BYTES) return { ok: false, problem: SKETCH_TOO_BIG };
  let head: Sides | null;
  try {
    head = sketchSize(new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer()));
  } catch {
    return wanted() ? { ok: false, problem: SKETCH_UNREAD } : null;
  }
  if (!wanted()) return null;
  if (head === null) return { ok: false, problem: SKETCH_NOT_IMAGE };
  if (tooLarge(head)) return { ok: false, problem: SKETCH_TOO_LARGE };
  let full: ImageBitmap;
  try {
    full = await decode(file);
  } catch {
    return wanted() ? { ok: false, problem: SKETCH_UNREAD } : null;
  }
  const sides: Sides = { width: full.width, height: full.height };
  const drawn = shrunk(sides);
  if (!wanted() || tooLarge(sides)) {
    full.close();
    return wanted() ? { ok: false, problem: SKETCH_TOO_LARGE } : null;
  }
  if (drawn === null) return { ok: true, image: full, sides };
  try {
    const image = await decode(full, drawn);
    if (wanted()) return { ok: true, image, sides };
    image.close();
    return null;
  } catch {
    return wanted() ? { ok: false, problem: SKETCH_UNREAD } : null;
  } finally {
    full.close();
  }
}

/** The sketch he chose: one bitmap at a time, the one before closed when another comes in and on Remove. */
export class Sketch {
  #image: ImageBitmap | null = null;
  // Each choice and each Remove takes the next number: a read begun under an older one is no longer wanted.
  #latest = 0;
  readonly #decode: Decode;

  constructor(decode: Decode) {
    this.#decode = decode;
  }

  /** The bitmap drawn, or null. */
  get image(): ImageBitmap | null {
    return this.#image;
  }

  /** `file` read and put in place of the sketch before, which is closed; a file refused leaves the sketch as it was. Null for a read that ended after a newer choice or Remove: closed, never put in. */
  async choose(file: Blob): Promise<ReadSketch | null> {
    const mine = (this.#latest += 1);
    const read = await readSketch(file, this.#decode, () => mine === this.#latest);
    if (read === null || !read.ok) return read;
    if (mine !== this.#latest) {
      read.image.close();
      return null;
    }
    this.#image?.close();
    this.#image = read.image;
    return read;
  }

  /** The sketch dropped and closed; a read under way is no longer wanted. */
  remove(): void {
    this.#latest += 1;
    this.#image?.close();
    this.#image = null;
  }
}
