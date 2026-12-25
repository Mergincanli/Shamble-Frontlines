// The tests' GLB writer: a small GLB file made in memory from a document and its binary bytes, with switches that
// plant a defect in the container. No model file is in git, so every check of the model checker runs on files this
// writes. No Node in it; its types are in glb-writer.d.mts. It writes what it is told: it is no exporter.

import { GLB_BIN, GLB_JSON, GLB_MAGIC } from "./glb.mjs";

/** Bytes filled up to a multiple of 4. */
function padded(bytes, fill) {
  const out = new Uint8Array(Math.ceil(bytes.length / 4) * 4).fill(fill);
  out.set(bytes);
  return out;
}

/** Numbers as 32-bit floats, little-endian. */
export function floats(numbers) {
  const out = new Uint8Array(numbers.length * 4);
  const view = new DataView(out.buffer);
  numbers.forEach((value, at) => view.setFloat32(at * 4, value, true));
  return out;
}

/** Numbers as unsigned 16-bit integers, little-endian. */
export function shorts(numbers) {
  const out = new Uint8Array(numbers.length * 2);
  const view = new DataView(out.buffer);
  numbers.forEach((value, at) => view.setUint16(at * 2, value, true));
  return out;
}

/** Parts laid end to end, each starting at a multiple of 4: the bytes, and one buffer view for each part. */
export function layOut(parts) {
  const views = [];
  let length = 0;
  for (const part of parts) {
    views.push({ buffer: 0, byteOffset: length, byteLength: part.length });
    length += Math.ceil(part.length / 4) * 4;
  }
  const bin = new Uint8Array(length);
  parts.forEach((part, at) => bin.set(part, views[at].byteOffset));
  return { bin, views };
}

/**
 * A GLB file's bytes. `doc` is the document, or its JSON chunk's text or bytes as they are (for a chunk that is no
 * JSON or no UTF-8); `bin` is the binary chunk or null for none; `how` plants a defect in the container.
 */
export function writeGlb(doc, bin = null, how = {}) {
  const text = typeof doc === "string" || doc instanceof Uint8Array ? doc : JSON.stringify(doc);
  const chunks = [[GLB_JSON, padded(typeof text === "string" ? new TextEncoder().encode(text) : text, 0x20)]];
  if (bin !== null) chunks.push([GLB_BIN, padded(bin, 0)]);
  if (how.binFirst === true) chunks.reverse();
  const length = 12 + chunks.reduce((sum, [, data]) => sum + 8 + data.length, 0);
  const out = new Uint8Array(length);
  const view = new DataView(out.buffer);
  view.setUint32(0, how.magic ?? GLB_MAGIC, true);
  view.setUint32(4, how.version ?? 2, true);
  view.setUint32(8, how.length ?? length, true);
  let at = 12;
  for (const [type, data] of chunks) {
    view.setUint32(at, data.length, true);
    view.setUint32(at + 4, type, true);
    out.set(data, at + 8);
    at += 8 + data.length;
  }
  return out;
}
