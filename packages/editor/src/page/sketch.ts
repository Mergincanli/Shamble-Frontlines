// The sketch's file (EDITOR_V2.md section 8, E4b; his LEVEL-B6, "A sketch image as see-through underlay"): a file he chose,
// decoded by the browser's `createImageBitmap` straight from the file, so no address of any kind is made for it and the
// page's policy needs nothing new (EDITOR_V2.md section 8, "an underlay image read from a chosen file"; serve.mjs sends
// img-src 'self'). Nothing is fetched or stored, and the image never reaches the level, a play copy or the Worker. A file
// the browser cannot read is said in a fixed sentence, never in the browser's own words. Text is set as text.
import type { Sides } from "../view/underlay.ts";

/** The browser's decoder, handed in: the window's `createImageBitmap`, or a test's. */
export type Decode = (source: Blob) => Promise<ImageBitmap>;

/** What a chosen file gives: its bitmap, or why not. */
export type ReadSketch = { readonly ok: true; readonly image: ImageBitmap } | { readonly ok: false; readonly problem: string };

/** The browser could not decode the file. */
export const SKETCH_UNREAD = "The browser could not read that image: choose a PNG or a JPEG.";

/** The status line once the sketch is in, its sides in pixels. */
export const sketchIn = (sides: Sides): string => `The sketch is in, ${sides.width} by ${sides.height} pixels, fitted into the bounds and half see-through; it is never saved.`;

/** A chosen file decoded, or the fixed sentence for one that is not. */
export async function readSketch(file: Blob, decode: Decode): Promise<ReadSketch> {
  try {
    return { ok: true, image: await decode(file) };
  } catch {
    return { ok: false, problem: SKETCH_UNREAD };
  }
}
