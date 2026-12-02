import { BLOCK_LAYOUT, LAYOUT_HASH } from "./generated/block/layout.ts";

/** The answer of `checkLayoutHash`: the block has the layout these types describe, or why it does not. */
export type LayoutCheck =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: "too-short"; readonly byteLength: number }
  | { readonly ok: false; readonly reason: "layout-hash"; readonly expected: number; readonly found: number };

/**
 * Compares the layout hash in a block's header with the hash these types were generated with (ADR 0002 part 5).
 * The page calls it before it reads any other offset of a block, and refuses the block unless the answer is `ok`.
 * The hash is a `u32`, little-endian, as the block writer writes every number.
 *
 * It finds drift between the writer and the page; it is not a security check. A block that passes still has every
 * count and offset checked against its length by whoever reads it. Given an `ArrayBuffer` it never throws; the
 * caller makes sure it has one.
 */
export function checkLayoutHash(block: ArrayBuffer): LayoutCheck {
  const header = BLOCK_LAYOUT.header;
  // The header holds more than the hash (its counts), so the hash is read once its 4 bytes are there, before the
  // whole header is asked for: a block in an older, shorter layout is refused as "layout-hash", not as "too-short".
  const hashAt = header.fields.layout_hash.offset;
  if (block.byteLength < hashAt + 4) {
    return { ok: false, reason: "too-short", byteLength: block.byteLength };
  }
  const found = new DataView(block).getUint32(hashAt, true);
  if (found !== LAYOUT_HASH) {
    return { ok: false, reason: "layout-hash", expected: LAYOUT_HASH, found };
  }
  if (block.byteLength < header.stride) {
    return { ok: false, reason: "too-short", byteLength: block.byteLength };
  }
  return { ok: true };
}
