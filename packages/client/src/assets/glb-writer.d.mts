/** Numbers as 32-bit floats, little-endian. */
export function floats(numbers: readonly number[]): Uint8Array;
/** Numbers as unsigned 16-bit integers, little-endian. */
export function shorts(numbers: readonly number[]): Uint8Array;

/** One part's buffer view in the binary chunk. */
export interface WrittenView {
  buffer: 0;
  byteOffset: number;
  byteLength: number;
  byteStride?: number;
}

/** Parts laid end to end, each starting at a multiple of 4: the bytes, and one buffer view for each part. */
export function layOut(parts: readonly Uint8Array[]): { bin: Uint8Array; views: WrittenView[] };

/** A defect planted in the container: another magic, another version, another length in the header, the binary chunk first. */
export interface ContainerDefect {
  readonly magic?: number;
  readonly version?: number;
  readonly length?: number;
  readonly binFirst?: boolean;
}

/**
 * A GLB file's bytes. `doc` is the document, or its JSON chunk's text or bytes as they are; `bin` is the binary chunk
 * or null for none; `how` plants a defect in the container.
 */
export function writeGlb(doc: object | string | Uint8Array, bin?: Uint8Array | null, how?: ContainerDefect): Uint8Array;
